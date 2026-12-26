import connect from "../config/db.js";
import { startAuditWorker } from "./audit.worker.js";



const start = async () => {
    try {
        await connect();
        await startAuditWorker();

        console.log("Audit worker process started");
    } catch (error) {
        console.error("Worker startup failed:", error);
        process.exit(1);
    }
};

start();