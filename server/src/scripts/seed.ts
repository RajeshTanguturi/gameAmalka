import { connectDB, disconnectDB } from '../config/db.js';
import { ensureSeeded } from '../services/seedService.js';

async function run() {
  try {
    await connectDB();
    await ensureSeeded();
    console.log('Database seeded successfully.');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
