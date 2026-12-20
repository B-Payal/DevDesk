import app from "./app.js";
import "dotenv/config";
import connect from "./config/db.js";
import { connectRedis } from "./config/redis.js";


const port = process.env.PORT;

const startDB = async () => {
    try {
        await connect();

        try {
            await connectRedis();
        } catch (error) {
            console.warn("Redis unavailable. Running without cache.");
        }

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
};

startDB();