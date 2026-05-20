import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { tutorRoutes } from './routes/tutors';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/user';
import { studentRoutes } from './routes/students/student';
import { tutorClassRoutes } from './routes/tutor.class';
import { notificationRoutes } from './routes/notification';
import { attendanceRoutes } from './routes/attendance';
import { stripeWebhookRoutes } from './routes/webhooks';
import { studentPaymentRoutes } from './routes/students/payments';
import { adminRoutes } from './routes/admin';

const fastify = Fastify({
  logger: true,
  disableRequestLogging: false,
});

const start = async () => {
  try {
    // Register CORS first
    await fastify.register(cors, {
      origin: [
        'http://localhost:5173',
        'https://tutoring-sand.vercel.app',
        /\.vercel\.app$/,
      ],
      credentials: true,
      exposedHeaders: ['X-Refreshed-Token'],
    });

    // IMPORTANT: Register Stripe webhooks BEFORE rate limiting and body parsing
    await fastify.register(stripeWebhookRoutes, { prefix: '/api' });

    // Conditionally register rate limiting
    const RATE_LIMIT_ENABLED = process.env.RATE_LIMIT_ENABLED !== 'false';
    
    if (RATE_LIMIT_ENABLED) {
      await fastify.register(rateLimit, {
        global: true,
        max: 100,
        timeWindow: '15 minutes',
        skipOnError: true,
        allowList: (req) => {
          return req.url === '/api/webhooks/stripe';
        }
      });
      fastify.log.info('Rate limiting enabled');
    } else {
      fastify.log.warn('⚠️  Rate limiting DISABLED - not recommended for production');
    }

    // Health check endpoint
    fastify.get('/', async (request, reply) => {
      return { 
        status: 'ok', 
        message: 'Tutoring API is running',
        timestamp: new Date().toISOString()
      };
    });

    // Register other API routes
    await fastify.register(async (instance) => {
      await adminRoutes(instance);
      await attendanceRoutes(instance);
      await tutorRoutes(instance);
      await authRoutes(instance);
      await studentPaymentRoutes(instance);
      await studentRoutes(instance);
      await tutorClassRoutes(instance);
      await notificationRoutes(instance);
      await userRoutes(instance);
    }, { prefix: '/api' });

    const port = parseInt(process.env.PORT || '8000');
    const host = process.env.HOST || '0.0.0.0';
    
    await fastify.listen({ port, host });
    console.log(`Server is running on http://${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();