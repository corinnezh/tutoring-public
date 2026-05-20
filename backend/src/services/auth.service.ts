import { db } from '../db/index';
import { users, emailVerificationTokens } from '../db/schema';
import { eq, and, lt, gt } from 'drizzle-orm';
import { generateToken } from '../utils/jwt';
import crypto from 'crypto';

const VERIFICATION_TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

interface RegisterUserData {
  email: string;
  password: string; // This will be the hashed password
  name: string;
  accountType: 'student' | 'tutor';
}

interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'admin';
  passwordHash: string;
  isEmailVerified: boolean;
  profileComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const authService = {
  async registerUser(data: {
    email: string;
    password: string;
    name: string;
    accountType: 'student' | 'tutor';
  }): Promise<{ user: UserResponse; verificationToken: string }> {
    // Check if user already exists
    const existingUser = await this.getUserByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    // Determine role and tutor status
    const role = data.accountType;
    const tutorStatus = data.accountType === 'tutor' ? 'pending' : null;

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email: data.email,
        name: data.name,
        role: role,
        passwordHash: data.password, // Already hashed in the route
        isEmailVerified: false,
        profileComplete: false,
        tutorStatus: tutorStatus,  // Set to 'pending' for tutors
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hour expiry

    await db.insert(emailVerificationTokens).values({
      userId: newUser.id,
      token: verificationToken,
      expiresAt,
    });

    return {
      user: newUser as UserResponse,
      verificationToken,
    };
  },

  async getUserByEmail(email: string): Promise<UserResponse | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user ? (user as UserResponse) : null;
  },

  async getUserById(id: string): Promise<UserResponse | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user ? (user as UserResponse) : null;
  },

  async generateToken(user: UserResponse): Promise<string> {
    return generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    });
  },

async verifyEmail(token: string): Promise<UserResponse | null> {
    // Find valid verification token (not expired)
    const [verificationRecord] = await db
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.token, token),
          gt(emailVerificationTokens.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!verificationRecord) {
      return null;
    }

    // Update user to mark email as verified
    const [updatedUser] = await db
      .update(users)
      .set({
        isEmailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, verificationRecord.userId))
      .returning();

    // Delete the used verification token
    await db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.id, verificationRecord.id));

    // Send welcome email
    const { emailService } = await import('./email.service');
    try {
      await emailService.sendWelcomeEmail(updatedUser as UserResponse);
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't fail the verification if email sending fails
    }

    return updatedUser as UserResponse;
  },

  async resendVerificationEmail(email: string): Promise<void> {
    const user = await this.getUserByEmail(email);

    if (!user) {
      throw new Error('User not found');
    }

    if (user.isEmailVerified) {
      throw new Error('Email already verified');
    }

    // Delete any existing verification tokens for this user
    await db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.userId, user.id));

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY);

    await db.insert(emailVerificationTokens).values({
      userId: user.id,
      token: verificationToken,
      expiresAt: expiresAt,
      createdAt: new Date(),
    });

    // Send verification email
    const { emailService } = await import('./email.service');
    await emailService.sendVerificationEmail({
      ...user,
      verificationToken: verificationToken
    });
  },

  // Clean up expired verification tokens (run this periodically)
  async cleanupExpiredTokens(): Promise<void> {
    await db
      .delete(emailVerificationTokens)
      .where(lt(emailVerificationTokens.expiresAt, new Date()));
  },
};