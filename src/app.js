// src/app.js
import 'dotenv/config'; // Load .env file
import express from 'express';
import { sequelize } from './config/database.js';
import apiRoutes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('Country API (ESM) is running!');
});

// Global Error Handler
app.use(errorHandler);

// We export 'app' and 'sequelize' for our server.js to use
export { app, sequelize };