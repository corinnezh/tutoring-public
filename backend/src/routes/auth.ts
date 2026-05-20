import { FastifyInstance } from 'fastify';
import { authService } from '../services/auth.service';
import { emailService } from '../services/email.service';
import { 
  hashPassword, 
  comparePassword, 
  validatePassword, 
  isCommonPassword 
} from '../utils/password';

export async function authRoutes(fastify: FastifyInstance) {
  // Apply stricter rate limiting to auth routes
  const authRateLimit = {
    config: {
      rateLimit: {
        max: 5,
        timeWindow: '15 minutes'
      }
    }
  };

  const strictAuthRateLimit = {
    config: {
      rateLimit: {
        max: 3,
        timeWindow: '15 minutes'
      }
    }
  };

  // Registration
  fastify.post('/auth/register', authRateLimit, async (request, reply) => {
    const { email, password, name, accountType } = request.body as {
      email: string;
      password: string;
      name: string;
      accountType: 'student' | 'tutor';
    };

    // Validate input
    if (!email || !password || !name || !accountType) {
      return reply.code(400).send({ 
        error: 'Missing required fields' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return reply.code(400).send({ 
        error: 'Invalid email format' 
      });
    }

    if (!['student', 'tutor'].includes(accountType)) {
      return reply.code(400).send({ 
        error: 'Invalid account type' 
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return reply.code(400).send({ 
        error: 'Password does not meet requirements',
        details: passwordValidation.errors
      });
    }

    // Check for common passwords
    if (isCommonPassword(password)) {
      return reply.code(400).send({ 
        error: 'Password is too common. Please choose a more secure password.' 
      });
    }

    try {
      // Hash the password before storing
      const hashedPassword = await hashPassword(password);

      // Create user with hashed password
      const result = await authService.registerUser({
        email,
        password: hashedPassword,
        name,
        accountType
      });

      // Send verification email - don't fail registration if email fails
      try {
        await emailService.sendVerificationEmail({
          ...result.user,
          verificationToken: result.verificationToken
        });
      } catch (emailError: any) {
        fastify.log.error('Failed to send verification email:', emailError);
        // Continue with registration even if email fails
      }

      return reply.code(201).send({
        message: 'Account created successfully. Please check your email to verify.',
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          role: result.user.role,
          tutorStatus: result.user.role === 'tutor'
        }
      });
    } catch (error: any) {
      if (error.message === 'Email already exists') {
        return reply.code(409).send({ error: error.message });
      }
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to create account' 
      });
    }
  });

  // Login - stricter rate limiting to prevent brute force
  fastify.post('/auth/login', strictAuthRateLimit, async (request, reply) => {
    const { email, password } = request.body as {
      email: string;
      password: string;
    };

    if (!email || !password) {
      return reply.code(400).send({ 
        error: 'Email and password required' 
      });
    }

    try {
      const user = await authService.getUserByEmail(email);
      
      if (!user) {
        // Use a generic message to prevent user enumeration
        return reply.code(401).send({ 
          error: 'Invalid email or password' 
        });
      }

      // Compare password with hashed password
      const isPasswordValid = await comparePassword(password, user.passwordHash);

      if (!isPasswordValid) {
        return reply.code(401).send({ 
          error: 'Invalid email or password' 
        });
      }

      // Check if email is verified
      if (!user.isEmailVerified) {
        return reply.code(403).send({ 
          error: 'Please verify your email before logging in',
          needsVerification: true
        });
      }

      // Generate token
      const token = await authService.generateToken(user);

      return reply.send({
        token: token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tutorStatus: user.role === 'tutor',
          isEmailVerified: user.isEmailVerified
        }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Login failed' 
      });
    }
  });

  // Verify email
  fastify.get('/auth/verify-email/:token', async (request, reply) => {
    const { token } = request.params as { token: string };

    try {
      const user = await authService.verifyEmail(token);

      if (!user) {
        return reply.code(400).send({ 
          error: 'Invalid or expired verification token' 
        });
      }

      return reply.send({
        message: 'Email verified successfully',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified
        }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Verification failed' 
      });
    }
  });

  // Resend verification email
  fastify.post('/auth/resend-verification', authRateLimit, async (request, reply) => {
    const { email } = request.body as { email: string };

    if (!email) {
      return reply.code(400).send({ error: 'Email required' });
    }

    try {
      await authService.resendVerificationEmail(email);
      return reply.send({ 
        message: 'Verification email sent' 
      });
    } catch (error: any) {
      if (error.message === 'User not found') {
        // Don't reveal if email exists or not
        return reply.send({ 
          message: 'If that email exists, a verification email has been sent' 
        });
      }
      if (error.message === 'Email already verified') {
        return reply.code(400).send({ error: error.message });
      }
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to send verification email' 
      });
    }
  });
}