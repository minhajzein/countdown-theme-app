import { Timer } from "../models/Timer";
import { connectDB } from "../db.server";

export async function createTimer(data: any) {
    await connectDB();
    const timer = await Timer.create(data);
    return timer.toObject();
}

export async function getTimers(shop: string) {
    await connectDB();
    const timers = await Timer.find({ shop }).sort({ createdAt: -1 }).lean();
    return timers.map(timer => ({
        ...timer,
        _id: timer._id.toString()
    }));
}

export async function getTimer(id: string) {
    await connectDB();
    const timer = await Timer.findById(id).lean();
    if (!timer) return null;
    return {
        ...timer,
        _id: timer._id.toString()
    };
}

export async function updateTimer(id: string, data: any) {
    await connectDB();
    return Timer.findByIdAndUpdate(id, data, { new: true }).lean();
}

export async function deleteTimer(id: string) {
    await connectDB();
    return Timer.findByIdAndDelete(id).lean();
}
