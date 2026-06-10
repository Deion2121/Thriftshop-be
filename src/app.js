import express from 'express';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/routes.js';
import assetRoutes from './routes/assetRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { securityMiddleware } from './middleware/security.js';

const app = express();

// --- Middleware ---
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Security middleware (CORS, headers, etc.)
securityMiddleware(app);

// --- Routes ---
app.use('/api/users', userRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/products', productRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/settings', settingsRoutes);

// --- 404 Handler ---
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

// --- Global Error Handler ---
app.use((err, req, res, next) => {
  console.error('Error:', err.message, err.stack);
  const statusCode = err.statusCode || 500;
  let message = statusCode >= 500 ? 'Internal Server Error' : (err.message || 'Request failed');
  
  if (err.code === 'ER_NO_SUCH_TABLE') {
    message = 'Database table not found. Please ensure the database is properly initialized.';
  }
  
  res.status(statusCode).json({
    status: err.status || 'error',
    message,
  });
});

export default app;
