import { Timer } from "../models/Timer";
import { connectDB } from "../db.server";
import { Analytics } from "../models/Analytics";

// Helper to handle CORS if needed, though usually App Proxy or App Embed handles it differently.
// For App Embed, we might get requests from the storefront domain.
// We will set Access-Control-Allow-Origin to * for now to allow widget fetch.

export const loader = async ({ request }: { request: Request }) => {
    await connectDB();
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop");
    const productId = url.searchParams.get("productId");
    const collectionIds = url.searchParams.get("collectionIds")?.split(",") || [];

    if (!shop) {
        return new Response(JSON.stringify({ error: "Missing shop parameter" }), {
            status: 400,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        });
    }

    // Find active timers for this shop
    const now = new Date();
    const timers = await Timer.find({
        shop,
        status: "ACTIVE",
        $or: [
            { type: "EVERGREEN" },
            {
                type: "FIXED",
                startDate: { $lte: now },
                endDate: { $gte: now }
            }
        ]
    });

    // Filter based on targeting
    const matchedTimers = timers.filter(timer => {
        if (timer.targetType === "ALL") return true;
        if (timer.targetType === "PRODUCT" && productId) {
            return timer.targetIds.includes(productId);
        }
        if (timer.targetType === "COLLECTION" && collectionIds.length > 0) {
            return collectionIds.some((id: string) => timer.targetIds.includes(id));
        }
        return false;
    });

    // Record impression (async, don't await to keep response fast)
    // We can debounce this or use a separate analytics endpoint if high traffic
    if (matchedTimers.length > 0) {
        matchedTimers.forEach(timer => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            Analytics.findOneAndUpdate(
                { timerId: timer._id, date: today },
                { $inc: { views: 1 }, $setOnInsert: { shop } },
                { upsert: true }
            ).exec();
        });
    }

    return new Response(JSON.stringify(matchedTimers), {
        headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
        },
    });
};
