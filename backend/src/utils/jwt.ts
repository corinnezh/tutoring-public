import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';
const JWT_EXPIRY = '15m'; // Session timeout: 15 minutes of inactivity

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

// Generate a refreshed token with the same payload but new expiry
export function refreshToken(payload: JWTPayload): string {
  return generateToken(payload);
}