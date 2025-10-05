import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Import routes - V2 routes use pre-extracted topics (FAST, no runtime AI)
import standardsRoutes from './routes/standards_v2.js';
import searchRoutes from './routes/search_v2.js';
import comparisonRoutes from './routes/comparison_v2.js';
import insightsRoutes from './routes/insights_v2.js';
import processRoutes from './routes/process_v2.js';

// Import CommonJS modules for user data routes
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const bookmarksRoutes = require('./routes/bookmarks.js');
const readingHistoryRoutes = require('./routes/reading-history.js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/standards', standardsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/comparison', comparisonRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/process', processRoutes);
app.use('/api/bookmarks', bookmarksRoutes.default);
app.use('/api/reading-history', readingHistoryRoutes.default);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
