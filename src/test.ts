import mongoose from "mongoose";
import dotenv from "dotenv";

import { runWorkspaceAudit } from "./orchestrators/audit.orchestrator.js";

dotenv.config();
import connect from "./config/db.js";
const objective = "Audit the workspace documentation for authentication security, consistency, missing procedures and documentation quality.";

const workspaceId = "6b08fcf86125e71232732baf";

const run = async () => {
    try {
        await connect();

        const audit = await runWorkspaceAudit(
            objective,
            workspaceId
        );

        console.log("Audit ID:", audit.auditId);

        console.log("\nPlan:");
        console.log(audit.plan);

        console.log("\nTotal research results:");
        console.log(audit.researchResults.length);

        console.log("\nProposed findings:");
        console.log(audit.findings.length);

        console.log("\nVerified findings:");
        console.log(audit.verifiedFindings.length);

        console.log("\nFinal report:");
        console.log(audit.report);

    } catch (error) {
        console.error("Audit failed:", error);
    } finally {
        await mongoose.disconnect();
    }
};

run();