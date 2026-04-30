import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import config from "../config/config.js";
import crypto from 'crypto'
import { sendEmail } from "../services/email.service.js";
import otpModel from "../models/otp.model.js";
import { generateOTP, generateHTMLforEmail , resetPasswordCode} from "../utils/utils.js";

export async function register(req, res) {
    const { email, username, password } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({
            message:"email, username and password are required."
        })
    }
    try {
        const alreadyExisting = await userModel.findOne({
            $or: [
                { email },
                { username }       
            ]
        })
    
        if (alreadyExisting) {
            return res.status(400).json({
                message:"user already exists"
            })
        }
        
        const hashedPassword =await bcrypt.hash(password, 10);
    
        const user=await userModel.create({
            email,
            username,
            password: hashedPassword,
            role:"user"
        })
        await otpModel.deleteMany({ email });
        const otp = generateOTP();
        const html = generateHTMLforEmail(otp);
        await sendEmail(user.email, 'OTP Verification',
            'Your otp verification code here!', html
        );
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        const otpSave = await otpModel.create({
            email,
            otp: otpHash,
            expiresAt
        })
    
        return res.status(201).json({
            message: "user created successfully!",
            user: {
                username: user.username,
                email: user.email
                
            },
        })
        
    }
    catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            message:"email, password is required"
        })
    }
    try {
        const user = await userModel.findOne({ email}).select("+password");
    
        if (!user) {
            return res.status(401).json({
                message:"unauthorized user"
            })
        }
        if (!user.isVerified) {
            return res.status(403).json({
                message:"Get your gmail account verified first to access the services."
            })
        }
        if (user.lockedPass && user.lockedPassTime > new Date()) {
            return res.status(400).json({
                message:"Too many attempts,Try again later"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password);
    
        if (!isMatch) {
            user.passAttempts++;
                if (user.passAttempts >= 3) {
                    const lockedPassTime = Date.now() + 10 * 60 * 1000;
                    user.lockedPass = true;
                    user.lockedPassTime = lockedPassTime;
                }
                await user.save();

            return res.status(401).json({
                message:"Invalid credentials"
            })
        }
        
        user.lockedPass = false,
        user.lockedPassTime = null;
        user.passAttempts = 0;
        await user.save();
    
        const refreshToken = jwt.sign({
            id:user._id
        },
            config.JWT_SECRET, {
            expiresIn:"7d"
        })
    
        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
    
        const session = await sessionModel.create({
            user: user._id,
            ip: req.ip,
            userAgent: req.headers["user-agent"],
            refreshToken:refreshTokenHash
        })
    
        const accessToken = jwt.sign({
            id: user._id,
            sessionId:session._id
        }, config.JWT_SECRET, {
            expiresIn:"10m"
        })
        
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
    
        return res.status(200).json({
            message: "Logged in successfully!",
            user: {
                username: user.username,
                email: user.email
            },
            accessToken
        })
        
    } catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function getMe(req, res) {
    const user = req.user;
    try {
        return res.status(200).json({
            message: "user details shared here!",
            user: {
                username: user.username,
                email:user.email
            }
        })  
    }
    catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function rotateToken(req, res){
    const user = req.user;
    const session = req.session;
    try {
        const accessToken = jwt.sign({
            id: session.user,
            sessionId:session._id
        }, config.JWT_SECRET, {
            expiresIn:"10m"
        })
    
        const newRefreshToken = jwt.sign({
            id:session.user
        }, config.JWT_SECRET, {
            expiresIn:"7d"
        })
       
        const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");
    
        session.refreshToken = newRefreshTokenHash;
        await session.save();
    
        res.cookie('refreshToken',newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000       
        })
    
        return res.status(200).json({
            message: "token refreshed successfully!",
            accessToken
        }) 
    } catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }

}

export async function logout(req, res) {
    const session = req.session;
    const user = req.user;
    try {
        session.revoked = true;
        await session.save();
    
        return res.status(200).json({
            message:"user logged out successfully!"
        })
        
    } catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function logoutAll(req, res) {
    const user = req.user;
    try {
        await sessionModel.updateMany({
            user: user._id,
            revoked:false
        }, {
            revoked:true
        })
        
        return res.status(200).json({
            message:"user logged out from all devices successfully"
        }) 
    }
     catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function verifyEmail(req, res){
    const { email, otp } = req.body;
    try {
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
    
        const findOtp = await otpModel.findOne({
            email,
            otp:otpHash
        })
    
        if (!findOtp) {
            return res.status(401).json({
                message:"unauthorized!"
            })
        }
        if (findOtp.expiresAt <new Date()) {
            return res.status(400).json({
                message:"OTP expired"
            })
        }
       
    
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        user.isVerified = true;

        await user.save();
    
        await findOtp.deleteOne();
    
        return res.status(201).json({
            message: "user verified successfully!",
            user: {
                username: user.username,
                email: user.email,
                verified:user.isVerified
            }
        })
        
    }
     catch (err) {
        return res.status(500).json({
            message:"Internal Server error"
        })
    }
}

export async function changePassword(req, res) {
    const { oldPass, newPass } = req.body;
    const user = req.user;
    if (!oldPass || !newPass) {
        return res.status(400).json({ message: "Both old and new passwords are required." });
    }

    if (oldPass === newPass) {
        return res.status(400).json({ message: "Old and new passwords can't be the same." });
    }

    try {
        const userFromDb = await userModel.findById(user.id).select("+password");

        if (!userFromDb) {
            return res.status(404).json({ message: "User not found." });
        }

        const isMatch =await bcrypt.compare(oldPass, userFromDb.password);

        if (!isMatch) {
            return res.status(401).json({
                message:"old password isn't correct"
            })
        }
        const hash = await bcrypt.hash(newPass, 10);

        userFromDb.password = hash;
        await userFromDb.save();

        return res.status(200).json({
            message:"Password Changed successfully!"
        })
    } catch (err) {
        console.log(err);
        return res.status(500).json("Internal server error.");
    }
}

export async function requestOtp(req, res) {
    const { email } = req.body;
    try {
        const user = await userModel.findOne({ email });
    
        if (!user) {
            return res.status(401).json({
                message:"Unauthorized"
            })
        }
        
        await otpModel.deleteMany({ email });
        const otp = generateOTP();
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await otpModel.create({
            email:user.email,
            otp: otpHash,
            expiresAt
        })
        const html = resetPasswordCode(otp);
    
        await sendEmail(user.email, "Reset Password", "reset password verification code", html);
    
        return res.status(200).json({
            message:"Otp sent successfully!"
        })
        
    } catch (err) {
        return res.status(500).json({
            message:"Internal Server Error"
        })
    }
}
export async function verifyOtp(req, res) {
    const { email, otp } = req.body;
    try {
    
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");

        const findOtp = await otpModel.findOne({
            email,
            otp: otpHash
        });
        const user = await userModel.findOne({
            email
        })
        if (!user) {
            return res.status(400).json({
                message:"unauthorized"
            })
        }
        if (user.locked && user.lockUntil > new Date()) {
            return res.status(400).json({
                message:"Too many attempts, please try again after some time."
            })
        }
        if (user.lockUntil <= new Date()) {
            user.locked = false;
            user.lockUntil = null;
            await user.save();
        }
        if (!findOtp) {
            return res.status(400).json({
                message: "Invalid OTP"
            })
        }
        if (findOtp.expiresAt < new Date()) {
            return res.status(400).json({
                message:"Otp Expired"
            })
        }
       
        return res.status(200).json({
            message: "Otp verified successfully!"
        })
        
    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}
export async function resetPassword(req, res) {
    const { email, pass, otp } = req.body;
    try {     
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
    
        const findOtp = await otpModel.findOne({
            otp: otpHash,
            email
        })
        if (!findOtp) {
            return res.status(400).json({
                message:"Invalid otp"
            })
        }
         if (findOtp.expiresAt < new Date()) {
            return res.status(400).json({
                message:"Otp Expired"
            })
        }
       

        const user = await userModel.findOne({
            email
        })
        if (user.locked && user.lockUntil > new Date()) {
            return res.status(400).json({
                message:"Too many attempts, please try again after some time."
            })
        }

        if (user.lockUntil <= new Date()) {
            user.locked = false;
            user.lockUntil = null;
            await user.save();
        }
        const hash = await bcrypt.hash(pass, 10);
        
        user.password = hash;
        await user.save();
        
        await otpModel.deleteMany({ email });
        res.status(200).json({
            message: "Password reset successfully!"
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message:"Internal server error"
        })
    }
}

