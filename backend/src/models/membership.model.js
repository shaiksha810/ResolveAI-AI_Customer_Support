import mongoose from "mongoose"


const membershipSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },
    role: {
        type: String,
        enum: ["OWNER", "ADMIN", "SUPPORT_AGENT", "CUSTOMER"],
        required: true
    },
    status: {
        type: String,
        enum:["ACTIVE", "SUSPENDED", "REMOVED"],
        default: "ACTIVE",
        required: true
    },
    joinedAt: {
        type:Date,
        default:Date.now
    }
}, {timestamps:true})


const membershipModel = mongoose.model("Membership", membershipSchema)
export default membershipModel