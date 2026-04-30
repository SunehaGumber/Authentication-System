import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "user is necessary"],
    },
    refreshToken: {
        type: String,
        required:[true,"refresh token is necessary"]
    },
    ip: {
        type: String,
        required:[true,"ip is required"]
    },
    userAgent: {
        type: String,
        required:[true,"user-agent is required"]
    },
    revoked: {
        type: Boolean,
        default:false
    }
}, {
    timestamps:true
})

const sessionModel = new mongoose.model("session", sessionSchema);

export default sessionModel