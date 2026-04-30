import config from '../config/config.js';
import jwt from 'jsonwebtoken'
import userModel from '../models/user.model.js';


export async function authMiddleware(req, res,next) {
    const token = req.headers?.authorization?.split(" ")[1];
    let decoded;
    try {
       decoded= jwt.verify(token, config.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({
            message:"Unauthorized."
        })
    }
    
    const user = await userModel.findById(decoded.id)
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    if (!user.isVerified) {
        return res.status(403).json({ message: "Email not verified" });
    }
    req.user = user;
    return next();
}