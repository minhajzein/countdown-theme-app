import mongoose from "mongoose";

const TimerSchema = new mongoose.Schema({
    shop: { type: String, required: true, index: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["FIXED", "EVERGREEN"], required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    durationMinutes: { type: Number },
    status: { type: String, enum: ["ACTIVE", "PAUSED"], default: "ACTIVE" },
    targetType: { type: String, enum: ["ALL", "PRODUCT", "COLLECTION"], default: "ALL" },
    targetIds: { type: [String], default: [] }, // Array of product/collection GIDs
    designConfig: {
        type: Map,
        of: String,
        default: {
            backgroundColor: "#000000",
            textColor: "#ffffff",
            fontSize: "16px",
            position: "TOP",
        },
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Update `updatedAt` on save
TimerSchema.pre("save", function (this: any) {
    this.updatedAt = new Date();
});

export const Timer = mongoose.models.Timer || mongoose.model("Timer", TimerSchema);
