import mongoose from "mongoose";
import "dotenv/config"


async function connectDB() {
    try {
        if(!process.env.MONGODB_URL || !process.env.DB_NAME){
        throw Error("MONGODB_URL or DB_NAME is not defined in the environment");
        }

        const mongoUrl = new URL(process.env.MONGODB_URL);
        mongoUrl.pathname = `/${encodeURIComponent(process.env.DB_NAME)}`;
        // Docker's MONGO_INITDB_ROOT_USERNAME creates the root user in `admin`.
        mongoUrl.searchParams.set("authSource", "admin");
        const connectionInstance =  await mongoose.connect(mongoUrl.toString(), {
            serverSelectionTimeoutMS: 10000,
        });
        console.log(`MongoDB Connection successfully!! DB HOST ${connectionInstance.connection.host}`);
        
    } catch (error) {
        console.log("MongoDB Connection Error: ", error);
        throw error
    }
}

export default connectDB
