import { Worker, Job } from "bullmq";

import { queueRedisConfig } from "../config/queue.redis.js";
import { AUDIT_QUEUE_NAME } from "../queues/audit.queue.js";
import Audit from "../models/audit.model.js";

import { runWorkspaceAudit } from "../orchestrators/audit.orchestrator.js";

interface AuditJobData {
    auditId: string;
}

export const startAuditWorker = () => {
    const worker = new Worker<AuditJobData>(
        AUDIT_QUEUE_NAME,
        async (job: Job<AuditJobData>) => {
            const { auditId } = job.data;

            console.log(`Starting audit job: ${job.id}`);
            console.log(`Audit ID: ${auditId}`);

            const audit = await Audit.findById(auditId);

            if (!audit) {
                throw new Error(`Audit record not found: ${auditId}`);
            }

            audit.status = "running";
            await audit.save();

            try {
                const result = await runWorkspaceAudit(
                    audit.objective,
                    audit.workspaceId.toString()
                );

                audit.plan = result.plan;
                audit.researchResults = result.researchResults;
                audit.findings = result.findings;
                audit.verifiedFindings = result.verifiedFindings;
                audit.report = result.report;
                audit.auditErrors = result.errors ?? [];

                audit.status = result.report ? "completed" : "failed";

                await audit.save();

                console.log(`Audit job completed: ${job.id}`);

                return {
                    auditId: audit._id.toString(),
                    status: audit.status,
                };

            } catch (error) {
               const message = error instanceof Error 
               ? error.message 
               : "Audit execution failed"
               audit.auditErrors.push({
                taskId:null,
                stage:"worker",
                error:message
               })

               const maxAttemps = job.opts.attempts??1;
               const willRetry = job.attemptsMade+1<maxAttemps;
               audit.status = willRetry ? "queued" : "failed"
               await audit.save();
               throw error;
            }
        },
        {
            connection: queueRedisConfig,
            concurrency: 2,
        }
    );

    worker.on("completed", (job) => {
        console.log(`Job ${job.id} completed successfully`);
    });

    worker.on("failed", (job, error) => {
        console.error(`Job ${job?.id} failed:`, error.message);
    });

    worker.on("error", (error) => {
        console.error("Audit worker error:", error);
    });

    return worker;
};