import { Router } from "express";
import * as authController from '../controllers/auth.controller.js';
import { authMiddleware } from "../middleware/auth.middleware.js";
import { sessionMiddleware, allowRevokedSessionMiddleware } from "../middleware/session.middleware.js";
import { rateLimiterMiddleWare } from "../middleware/ratelimiter.middleware.js";
const authRouter = Router();

/**
 * POST -api/auth/register
 */

authRouter.post('/register', authController.register);

/**
 * POST- api/auth/login
 */

authRouter.post('/login', authController.login)

/**
 * GET/api/auth/get-me
 */

authRouter.get('/get-me',authMiddleware, authController.getMe)

/**
 * GET/api/auth/refresh-token
 */

authRouter.patch('/refresh-token',sessionMiddleware, authController.rotateToken)

/**
 * GET/api/auth/logout
 */

authRouter.patch('/logout',sessionMiddleware, authController.logout)

/**
 * GET/api/auth/logout-all
 */

authRouter.patch('/logout-all',allowRevokedSessionMiddleware, authController.logoutAll)

/**
 * POST/api/auth/verifyEmail
 */
authRouter.post('/verify-email', authController.verifyEmail);

/**
 * PATCH/api/auth/change-password
 */
authRouter.patch('/change-password', authMiddleware, authController.changePassword);

/**
 * PATCH/api/auth/reset-password
 *      Request OTP 
 *      Verify  OTP
 *      RESET PASSWORD
 */
authRouter.post('/request-otp',rateLimiterMiddleWare,authController.requestOtp);

authRouter.post('/verify-otp',authController.verifyOtp);

authRouter.post('/reset-password', authController.resetPassword);

export default authRouter;
