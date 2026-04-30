import userModel from "../models/user.model.js";
import jwt from 'jsonwebtoken';
import config from "../config/config.js";

export async function adminMiddleware(req, res,next) {
    const user = req.user;
  
    if (user.role !== 'admin') {
        return res.status(403).json({
            message:"You don't have access"
        })
    }
    
    req.user = user;
    next();
}