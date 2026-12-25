import { Queue } from "bullmq";
import { queueRedisConfig } from "../config/queue.redis.js";


export const AUDIT_QUEUE_NAME = "workspace_audit";


export const auditQueue = new Queue(
    AUDIT_QUEUE_NAME,
    {
        connection: queueRedisConfig,
        defaultJobOptions:{
            attempts:3,
            backoff:{
                type:"exponential",
                delay:5000
            },
            removeOnComplete:1000,
            removeOnFail: 5000
        }


    }
)