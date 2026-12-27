import mongoose from "mongoose";
import Audit from "../models/audit.model.js";
import Workspace from "../models/workspace.model.js";
//import { runWorkspaceAudit } from "../orchestrators/audit.orchestrator.js";
import { auditQueue } from "../queues/audit.queue.js";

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
        status: "queued"
    });

    try {
        //add job to BullMQ queue
        const job = await auditQueue.add(
            "run-audit",
            {
                auditId:audit._id.toString()
            },
            {
                jobId:audit._id.toString()
            }
        )
        audit.jobId=job.id?.toString()?? null;

        await audit.save();

        return audit;

    } catch (error) {

        // 8. Preserve failed audit
        audit.status = "failed";

        audit.auditErrors = [{
            taskId: null,
            stage: "planning",
            error: error instanceof Error
                ? error.message
                : "Failed to enqueue audit job"
        }];

        await audit.save();

        throw error;
    }
};


export const getAuditStatus = async (auditId: string , userId :string)=>{
    if(  !mongoose.Types.ObjectId.isValid(auditId) ||
        !mongoose.Types.ObjectId.isValid(userId)){
        throw new Error("Invalid audit ID or user Id")
    }


    const audit = await Audit.findById(auditId);

       if (!audit) {
        throw new Error("Audit not found");
    }

    const isMember = await Workspace.findOne({
        _id: audit.workspaceId,
        "members.userId": userId,
    }).select("_id");

     if (!isMember) {
        throw new Error("You are not authorized to access this audit");
    }

    return audit;

    
}