import jwt from 'jsonwebtoken'
import sessionModel from "../models/session.model.js";
import userModel from "../models/user.model.js";
import crypto from 'crypto'
import config from '../config/config.js';

export async function sessionMiddleware(req, res, next) {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({
      message: "unauthorized",
    });
  }
  let refreshtokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  let session = await sessionModel.findOne({
    refreshToken: refreshtokenHash,
    revoked: false,
  });
  if (!session) {
    return res.status(401).json({
      message: "session expired",
    });
  }

  const user = await userModel.findOne({
    _id: session.user,
  });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
    req.user = user;
    req.session = session;
  next();
}

export async function allowRevokedSessionMiddleware(req, res, next) {
    const token = req.cookies.refreshToken;

    if (!token) return res.status(401).json({ message: "unauthorized" });

    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await userModel.findById(decoded.id)

    if (!user) {
        return res.status(401).json({
            message:"not a legit user"
        })
    }
    req.user = user;
    next();
}
