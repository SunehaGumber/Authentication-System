import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"users"
    },
    adminEmail: {
        type: String,
    },
    action: {
        type: String,
        enum:["CHANGE_ROLE","DELETE_USER","VIEW_SESSIONS","REVOKE_SESSIONS"]
    },
    targetedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"users"
    },
    targetedUserEmail: {
        type: String,
    },
    oldValue: {
        type: mongoose.Schema.Types.Mixed,
        required:[true,"oldValue must be there"]
    },
    newValue: {
        type: mongoose.Schema.Types.Mixed,
        required:[true,"newValue must be there"]
    },
    eventTime: {
        type: Date,
        default: Date.now,
        immutable: true
    },
    ip: {
        type:String
    }
}, {
    timestamps:true
})

const auditLogModel = mongoose.model("auditLogs", auditLogSchema);
export default auditLogModel;