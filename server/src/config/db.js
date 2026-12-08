import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/deptstock';

  try {
    // Attempt standard connection first with 3 second timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`[DeptStock DB] MongoDB Connected successfully: ${mongoose.connection.host}`);
    return;
  } catch (err) {
    console.warn(`[DeptStock DB] Could not connect to MongoDB at "${uri}". Falling back to embedded MongoDB...`);
  }

  // Fallback to MongoMemoryServer
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[DeptStock DB] Connected to Embedded MongoDB Server: ${memUri}`);
    console.log(`[DeptStock DB] Perfect for local review/demonstration without needing standalone mongod.`);
  } catch (memErr) {
    console.error(`[DeptStock DB] Critical error: Unable to connect to MongoDB and in-memory fallback failed:`, memErr);
    process.exit(1);
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

