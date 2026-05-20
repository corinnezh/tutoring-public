import bcrypt from 'bcrypt';

async function hashPassword() {
  const password = 'AdminPass123!';
  const hash = await bcrypt.hash(password, 10);
  console.log('Hashed password:', hash);
  console.log('\nNow run this command:');
  console.log(`psql $DATABASE_URL -c "INSERT INTO users (email, name, role, password_hash, is_email_verified, profile_complete, created_at, updated_at) VALUES ('admin@ryseacademy.com', 'Admin', 'admin', '${hash}', true, true, NOW(), NOW());"`);
}

hashPassword();