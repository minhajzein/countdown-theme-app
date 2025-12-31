import mongoose from "mongoose";

const MONGODB_URI = "mongodb+srv://itspariocalicut:vvdrawqXegS8OQgd@cluster0.ro5s52j.mongodb.net/countdowns";

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env"
  );
}

let connectionPromise: Promise<any> | null = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose.connect(MONGODB_URI).then(conn => {
    console.log("MongoDB connected");
    return conn;
  }).catch(err => {
    connectionPromise = null;
    console.error("MongoDB connection error:", err);
    throw err;
  });

  return connectionPromise;
}

export default mongoose;
