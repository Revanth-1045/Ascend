import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB, isInMemoryDB } from './config/db.js';
import User from './models/User.js';
import { seedDatabase } from './utils/seed.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  if (isInMemoryDB() || process.env.AUTO_SEED === 'true') {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await seedDatabase();
    }
  }

  const server = app.listen(PORT, () => {
    console.log(
      `HireTrack server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer();
