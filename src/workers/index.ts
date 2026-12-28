import { tryCatch } from "bullmq";
import connect from "../config/db.js";
import { startAuditWorker } from "./audit.worker.js";
import mongoose from "mongoose";



const start = async () => {
    try {
        await connect();
        const worker =await startAuditWorker();

        console.log("Audit worker process started");

        let shuttingDown = false;

        const shutdown = async (signal : string)=>{
            if(shuttingDown) return;
            shuttingDown=true;

            console.log(`${signal} received. Shutting down worker...`);
            try {
                await worker.close();
                console.log("worker closed successfully");
                mongoose.disconnect();
                console.log("Mongoose disconnected");

                
            } catch (error) {
                 console.error("Error during shutdown:", error);

                process.exitCode = 1;
                
            }
        }

         process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));

    } catch (error) {
        console.error("Worker startup failed:", error);
        process.exit(1);
    }
};

start();