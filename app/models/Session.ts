import mongoose from "mongoose";

const SessionSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // Shopify Session ID
    shop: { type: String, required: true },
    state: { type: String, required: true },
    isOnline: { type: Boolean, default: false },
    scope: { type: String },
    expires: { type: Date },
    accessToken: { type: String, required: true },
    userId: { type: String }, // BigInt in SQL, String in Mongo usually safe
    firstName: { type: String },
    lastName: { type: String },
    email: { type: String },
    accountOwner: { type: Boolean, default: false },
    locale: { type: String },
    collaborator: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    refreshToken: { type: String },
    refreshTokenExpires: { type: Date },
});

export const SessionModel = mongoose.models.Session || mongoose.model("Session", SessionSchema);
