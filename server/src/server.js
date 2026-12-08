import dotenv from 'dotenv';
import http from 'http';
import app from './app.js';
import { connectDB, closeDB } from './config/db.js';
import { autoSeedIfEmpty } from './utils/seeder.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const startServer = async () => {
  try {
    console.log('[DeptStock] Booting backend server...');
    await connectDB();
    await autoSeedIfEmpty();

    server.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(` DeptStock API Server running on port ${PORT}`);
      console.log(` URL: http://localhost:${PORT}/api`);
      console.log(` Health Check: http://localhost:${PORT}/api/health`);
      console.log(` Dashboard Stats: http://localhost:${PORT}/api/dashboard/stats`);
      console.log(`=======================================================`);
    });
  } catch (error) {
    console.error('[DeptStock] Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  console.log('\n[DeptStock] Gracefully shutting down...');
  server.close(async () => {
    await closeDB();
    console.log('[DeptStock] Closed server and database connections.');
    process.exit(0);
  });
});

process.on('unhandledRejection', (err) => {
  console.error('[DeptStock] Unhandled Rejection:', err);
});

startServer();

