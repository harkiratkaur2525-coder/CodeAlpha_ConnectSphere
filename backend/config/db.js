import mongoose from 'mongoose';

const connectDB = async () => {
  const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';
  
  const options = {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true,
  };

  try {
    const conn = await mongoose.connect(connUri, options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Server is running, but database connection could not be established. Please make sure MongoDB is running.');
  }
};

export default connectDB;
