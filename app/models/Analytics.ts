import mongoose from "mongoose";

const AnalyticsSchema = new mongoose.Schema({
    timerId: { type: mongoose.Schema.Types.ObjectId, ref: "Timer", required: true, index: true },
    shop: { type: String, required: true, index: true },
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    date: { type: Date, default: Date.now, index: true }, // Store daily aggregated stats or raw hits? Aggregated is better for scale.
});

// Compound index for efficient querying by timer and date
AnalyticsSchema.index({ timerId: 1, date: 1 });

export const Analytics = mongoose.models.Analytics || mongoose.model("Analytics", AnalyticsSchema);
