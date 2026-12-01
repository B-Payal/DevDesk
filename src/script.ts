import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { semanticSearch } from "../src/services/semanticSearch.js";

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI!);

        const workspaceId = new mongoose.Types.ObjectId(
            "6b08fcf86125e71232732baf"
        );

        const results = await semanticSearch(
            "How does refresh token rotation work?",
            workspaceId,
            5
        );

        console.log("Results count:", results.length);
        console.dir(results, { depth: 4 });

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

test();