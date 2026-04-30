import express from 'express'
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js'
import adminRouter from './routes/admin.routes.js';
import cookieParser from 'cookie-parser';

const app = express();
app.use(cookieParser());

app.use(express.json());
app.use(morgan("dev"));

/**
 * Authentication API
 */
app.use('/api/auth', authRouter)

/**
 * Admin API
 */
app.use('/api/admin', adminRouter)

export default app;