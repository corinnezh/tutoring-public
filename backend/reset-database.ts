import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { sql } from 'drizzle-orm';

/**
 * Clean Database Reset Script
 * 
 * WARNING: This will DELETE ALL DATA and recreate all tables
 * Only use in development!
 */

async function resetDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool);

  console.log('⚠️  WARNING: This will delete ALL data in the database!');
  console.log('Starting database reset in 3 seconds...');
  
  await new Promise(resolve => setTimeout(resolve, 3000));

  try {
    console.log('\n1. Dropping all tables...');
    
    // Drop all tables (CASCADE will drop dependent objects)
    await db.execute(sql`
      DROP TABLE IF EXISTS notifications CASCADE;
      DROP TABLE IF EXISTS invoice_line_items CASCADE;
      DROP TABLE IF EXISTS invoices CASCADE;
      DROP TABLE IF EXISTS billing_cycles CASCADE;
      DROP TABLE IF EXISTS session_attendance CASCADE;
      DROP TABLE IF EXISTS class_sessions CASCADE;
      DROP TABLE IF EXISTS class_enrollments CASCADE;
      DROP TABLE IF EXISTS course_offerings CASCADE;
      DROP TABLE IF EXISTS courses CASCADE;
      DROP TABLE IF EXISTS class_groups CASCADE;
      DROP TABLE IF EXISTS trial_lessons CASCADE;
      DROP TABLE IF EXISTS student_payments CASCADE;
      DROP TABLE IF EXISTS terms CASCADE;
      DROP TABLE IF EXISTS tutors CASCADE;
      DROP TABLE IF EXISTS email_verification_tokens CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);
    
    console.log('✓ All tables dropped');

    console.log('\n2. Dropping all enums...');
    
    await db.execute(sql`
      DROP TYPE IF EXISTS notification_type CASCADE;
      DROP TYPE IF EXISTS attendance_status CASCADE;
      DROP TYPE IF EXISTS day_of_week CASCADE;
      DROP TYPE IF EXISTS enrollment_status CASCADE;
      DROP TYPE IF EXISTS booking_type CASCADE;
      DROP TYPE IF EXISTS session_status CASCADE;
      DROP TYPE IF EXISTS tutor_status CASCADE;
      DROP TYPE IF EXISTS user_role CASCADE;
      DROP TYPE IF EXISTS invoice_status CASCADE;
    `);
    
    console.log('✓ All enums dropped');

    console.log('\n3. Database reset complete!');
    console.log('\nNext steps:');
    console.log('1. Run: npx drizzle-kit generate');
    console.log('2. Run: npx drizzle-kit migrate');
    console.log('   or: npx drizzle-kit push');

  } catch (error) {
    console.error('❌ Reset failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run reset
resetDatabase()
  .then(() => {
    console.log('\n✅ Database reset completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Database reset failed:', error);
    process.exit(1);
  });