import userModel from "../models/user.model.js";

const otpRequests = new Map();
export async function rateLimiterMiddleWare(req, res, next) {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({
            message:"Unauthorized"
        })
    }
    const user = await userModel.findOne({ email });
    if (!user) {
        return res.status(404).json({ message:"User not found" });
    }
    const now = Date.now();
    const window = 10 * 60 * 1000;
    const limit = 3;

    if (!otpRequests.has(email)) {
        otpRequests.set(email, []);
    }

    const timeStamps = otpRequests.get(email);

    const filtered = timeStamps.filter(time => now - time < window);
    if (filtered.length >= limit) {
        const lockUntil = Date.now() + 10 * 60 * 1000;
        user.locked = true;
        user.lockUntil = lockUntil;
        await user.save();
        return res.status(429).json({
            message:"Too many otp requests"
        })
    }
    filtered.push(now);
    otpRequests.set(email, filtered);

    next();
}