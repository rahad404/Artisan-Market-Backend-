import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Artisan Market API is running' });
});

// Root info
app.get('/', (req, res) => {
  res.json({
    name: 'Artisan Market API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth/register, /api/auth/login',
      users: '/api/users/me',
      categories: '/api/categories',
      products: '/api/products',
      reviews: '/api/reviews',
      orders: '/api/orders',
      health: '/health',
    },
  });
});

// Error handler
app.use(errorHandler);

export default app;
