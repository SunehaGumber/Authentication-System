import { Router } from "express";
import * as adminController from '../controllers/admin.controller.js'
import { adminMiddleware } from "../middleware/admin.middleware.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
const adminRouter = Router();

/**
 * GET/api/admin/users
 */

adminRouter.get('/users', authMiddleware, adminMiddleware, adminController.getUsers);

/**
 * DELETE/api/admin/user/:id
 */
adminRouter.delete('/user/:id', authMiddleware, adminMiddleware, adminController.deleteUser);

/**
 * PATCH/api/admin/change-role
 */
adminRouter.patch('/change-role/:id', authMiddleware, adminMiddleware, adminController.changeRole);

/**
 * GET/api/admin/activeSessions/:id
 */
adminRouter.get('/activeSessions/:id', authMiddleware, adminMiddleware, adminController.getActiveSessions)

/**
 * PATCH/api/admin/revokeSession/:id
 */
adminRouter.patch('/revokeSessions/:id', authMiddleware, adminMiddleware, adminController.revokeAllSessions);

export default adminRouter;
