import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGODB_URI from environment variables.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}
