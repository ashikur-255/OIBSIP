import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { Admin } from '../src/models/Admin';
import { logger } from '../src/utils/logger';

async function main() {
  const name = process.argv[2] || process.env.ADMIN_NAME || 'Chef Marco Bellini';
  const email = (process.argv[3] || process.env.ADMIN_EMAIL || 'admin@fornoslice.com').toLowerCase();
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || 'AdminPassword123!';

  await connectDatabase();

  const existing = await Admin.findOne({ email });
  if (existing) {
    logger.info(`Admin already exists for ${email}`);
  } else {
    const admin = await Admin.create({ name, email, password });
    logger.info(`Created admin ${admin.email} (${admin.id})`);
  }

  await disconnectDatabase();
}

main().catch((err) => {
  logger.error('Failed to create admin', err);
  process.exit(1);
});
