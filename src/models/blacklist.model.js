import mongoose from "mongoose";


const blacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [ true, "Token is required for blacklisting"],
        unique: true,
        index: true
    },
    blacklistedAt: {
        type: Date,
        default: Date.now,
        immutable: true
    }
}, {timestamps: true});

blacklistSchema.index({createdAt: 1}, {expireAfterSeconds: 60 * 60 * 24 * 7}); // Automatically remove blacklisted tokens after 7 days



export default mongoose.model("Blacklist", blacklistSchema);