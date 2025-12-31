import { Session } from "@shopify/shopify-api";
import { SessionStorage } from "@shopify/shopify-app-session-storage";
import { SessionModel } from "./models/Session";
import { connectDB } from "./db.server";

export class MongooseSessionStorage implements SessionStorage {
    async storeSession(session: Session): Promise<boolean> {
        try {
            await connectDB();
            const sessionData = session.toObject ? session.toObject() : { ...session };

            // Clean up session data for MongoDB
            const cleanData = {
                id: session.id,
                shop: session.shop,
                state: session.state,
                isOnline: session.isOnline,
                scope: session.scope,
                expires: session.expires ? new Date(session.expires) : undefined,
                accessToken: session.accessToken,
                userId: (session as any).userId ? String((session as any).userId) : undefined,
                firstName: (session as any).firstName,
                lastName: (session as any).lastName,
                email: (session as any).email,
                accountOwner: (session as any).accountOwner,
                locale: (session as any).locale,
                collaborator: (session as any).collaborator,
                emailVerified: (session as any).emailVerified,
                refreshToken: (session as any).refreshToken,
                refreshTokenExpires: (session as any).refreshTokenExpires ? new Date((session as any).refreshTokenExpires) : undefined,
            };

            await SessionModel.findOneAndUpdate(
                { id: session.id },
                cleanData,
                { upsert: true, new: true }
            );
            console.log(`[SessionStorage] Stored session ${session.id} for ${session.shop}`);
            return true;
        } catch (error) {
            console.error("Error storing session:", error);
            return false;
        }
    }

    async loadSession(id: string): Promise<Session | undefined> {
        try {
            await connectDB();
            const doc = await SessionModel.findOne({ id });
            if (!doc) {
                console.log(`[SessionStorage] No session found for id: ${id}`);
                return undefined;
            }

            const data = doc.toObject();
            if (data.expires) data.expires = new Date(data.expires);
            if (data.refreshTokenExpires) data.refreshTokenExpires = new Date(data.refreshTokenExpires);

            console.log(`[SessionStorage] Loaded session ${id} for ${data.shop}`);
            return new Session(data as any);
        } catch (error) {
            console.error("Error loading session:", error);
            return undefined;
        }
    }

    async deleteSession(id: string): Promise<boolean> {
        try {
            await connectDB();
            await SessionModel.deleteOne({ id });
            return true;
        } catch (error) {
            console.error("Error deleting session:", error);
            return false;
        }
    }

    async deleteSessions(ids: string[]): Promise<boolean> {
        try {
            await connectDB();
            await SessionModel.deleteMany({ id: { $in: ids } });
            return true;
        } catch (error) {
            console.error("Error deleting sessions:", error);
            return false;
        }
    }

    async findSessionsByShop(shop: string): Promise<Session[]> {
        try {
            await connectDB();
            const docs = await SessionModel.find({ shop });
            return docs.map(doc => {
                const data = doc.toObject();
                if (data.expires) data.expires = new Date(data.expires);
                return new Session(data as any);
            });
        } catch (error) {
            console.error("Error finding sessions by shop:", error);
            return [];
        }
    }
}
