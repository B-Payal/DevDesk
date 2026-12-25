import mongoose from "mongoose";
import Audit from "../models/audit.model.js";
import Workspace from "../models/workspace.model.js";
import { runWorkspaceAudit } from "../orchestrators/audit.orchestrator.js";

interface CreateAuditInput {
    workspaceId: string;
    userId: string;
    objective: string;
}

export const createAudit = async ({
    workspaceId,
    userId,
    objective
}: CreateAuditInput) => {

    // 1. Validate workspace ID
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        throw new Error("Invalid workspace ID");
    }

    // 2. Validate authenticated user ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID");
    }

    // 3. Validate objective
    if (!objective?.trim()) {
        throw new Error("Audit objective is required");
    }

    // 4. Verify workspace membership
    const workspace = await Workspace.findOne({
        _id: workspaceId,
        "members.userId": userId
    }).select("_id");

    if (!workspace) {
        throw new Error("Workspace not found or access denied");
    }

    // 5. Create persistent audit record
    const audit = await Audit.create({
        workspaceId,
        objective: objective.trim(),
        status: "running"
    });

    try {
        // 6. Execute existing AI workflow
        const result = await runWorkspaceAudit(
            objective.trim(),
            workspaceId
        );

        // 7. Persist audit results
        audit.plan = result.plan;
        audit.researchResults = result.researchResults;
        audit.findings = result.findings;
        audit.verifiedFindings = result.verifiedFindings;
        audit.report = result.report;
        audit.auditErrors = result.errors ?? [];

        audit.status = result.report ? "completed" : "failed";

        await audit.save();

        return audit;

    } catch (error) {

        // 8. Preserve failed audit
        audit.status = "failed";

        audit.auditErrors = [{
            taskId: null,
            stage: "report",
            error: error instanceof Error
                ? error.message
                : "Audit execution failed"
        }];

        await audit.save();

        throw error;
    }
};