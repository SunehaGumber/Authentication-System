import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required:[true,"Email is required"]
    },
    otp: {
        type: String,
        required:[true,"otp hash is required"]
    },
    expiresAt: {
        type: String,
        required:[true,"Expiry time is required"]
    }
}, {
    timestamps:true
})

const otpModel = mongoose.model('otp', otpSchema);
export default otpModel;