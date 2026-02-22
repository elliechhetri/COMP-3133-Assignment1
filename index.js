import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { ApolloServer } from 'apollo-server-express';
import typeDefs from './schemas/schema.js';
import resolvers from './resolvers/resolvers.js';

dotenv.config();

const app = express();

const DB_CONNECTION = `mongodb+srv://${process.env.DB_USER_NAME}:${process.env.DB_PASSWORD}@lab3cluster.${process.env.CLUSTER_ID}.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=lab3Cluster`;

const connectDB = async () => {
  try {
    await mongoose.connect(DB_CONNECTION);
    console.log(' Connected to MongoDB Atlas');
  } catch (error) {
    console.error(` MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

async function startServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    formatError: (error) => {
      return {
        message: error.message,
        locations: error.locations,
        path: error.path,
      };
    },
  });

  await server.start();

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  server.applyMiddleware({ app, path: '/graphql' });

  await connectDB();

  app.listen(process.env.PORT, () => {
    console.log(` Server ready at http://localhost:${process.env.PORT}/graphql`);
  });
}

startServer();