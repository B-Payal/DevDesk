import mongoose from "mongoose";
import Audit from "../models/audit.model.js";
import Workspace from "../models/workspace.model.js";
//import { runWorkspaceAudit } from "../orchestrators/audit.orchestrator.js";
import { auditQueue } from "../queues/audit.queue.js";

interface CreateAuditInput {
    workspaceId: string;
    userId: string;
    objective: string;
    idempotencyKey: string;
}

export const createAudit = async ({
    workspaceId,
    userId,
    objective,
    idempotencyKey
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

        // 4. Validate idempotency key
    const normalizedKey = idempotencyKey?.trim();

    if (!normalizedKey || normalizedKey.length > 128) {
        throw new Error("Invalid idempotency key");
    }

    // 4. Verify workspace membership
    const workspace = await Workspace.findOne({
        _id: workspaceId,
        "members.userId": userId
    }).select("_id");

    if (!workspace) {
        throw new Error("Workspace not found or access denied");
    }

     // 6. Check whether this request already exists
    const existingAudit = await Audit.findOne({
        workspaceId,
        idempotencyKey: normalizedKey,
    });

    if (existingAudit) {
        if (existingAudit.objective !== objective.trim()) {
            throw new Error(
                "Idempotency key already used for a different objective"
            );
        }

        return existingAudit;
    }
    let audit;

    // 5. Create persistent audit record
    try{ 
        audit = await Audit.create({
        workspaceId,
        objective: objective.trim(),
        idempotencyKey:normalizedKey,
        status: "queued"
    });}catch(error){
         // Handle simultaneous requests using the same key
        if (
            error instanceof mongoose.mongo.MongoServerError &&
            error.code === 11000
        ) {
            const existing = await Audit.findOne({
                workspaceId,
                idempotencyKey: normalizedKey,
            });

            if (!existing) {
                throw error;
            }

            if (existing.objective !== objective.trim()) {
                throw new Error(
                    "Idempotency key already used for a different objective"
                );
            }

            return existing;
        }

        throw error;
    }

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