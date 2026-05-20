import pg from 'pg';
const { Client } = pg;

async function runMigration() {
  const client = new Client({
    connectionString: 'postgresql://postgres:OyiLwCuEKukCYmYRTLgoUcLLSVJEMvOc@turntable.proxy.rlwy.net:26067/railway',
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Create attendance status enum
    console.log('Creating attendance_status enum...');
    await client.query(`
      CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late');
    `);
    console.log('✓ Created attendance_status enum');

    // Create session_attendance table
    console.log('Creating session_attendance table...');
    await client.query(`
      CREATE TABLE session_attendance (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
        student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status attendance_status NOT NULL,
        marked_at TIMESTAMP DEFAULT NOW() NOT NULL,
        marked_by UUID REFERENCES users(id),
        UNIQUE(session_id, student_id)
      );
    `);
    console.log('✓ Created session_attendance table');

    // Create indexes
    console.log('Creating indexes...');
    await client.query(`
      CREATE INDEX idx_session_attendance_session ON session_attendance(session_id);
    `);
    await client.query(`
      CREATE INDEX idx_session_attendance_student ON session_attendance(student_id);
    `);
    console.log('✓ Created indexes');

    console.log('\n✅ Migration completed successfully!');

  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    await client.end();
  }
}

runMigration()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));