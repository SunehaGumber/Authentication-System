import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is necessary"],
        unique: [true, "Email should be unique"],
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Invalid Email"]
    },
    username: {
        type: String,
        required: [true, "username is required"],
        unique: [true, "username should be unique"]
    },
    password: {
        type: String,
        select: false,
        minLength: [6, "password must contain atleast 6 characters"],
        required: [true, "password is required"]
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default:"user"
    },
    isVerified: {
        type: Boolean,
        default:"false"
    },
    locked: {
        type: Boolean,
        default: false
    },
    lockUntil: {
        type: String,
    },
    passAttempts: {
        type: Number,
        default: 0
    },
    lockedPass: {
        type: Boolean,
        default: false,
    },
    lockedPassTime: {
        type: String,
    }
});

const userModel = new mongoose.model("user", userSchema);

export default userModel;
