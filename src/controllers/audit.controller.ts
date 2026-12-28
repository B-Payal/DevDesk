import type { Request, Response} from "express";
import { createAudit } from "../services/audit.service.js";
import { getAuditStatus } from "../services/audit.service.js";

export const createAuditController = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = req.user?.userId;
        const idempotencyKey = req.header("Idempotency-Key");
        if (!idempotencyKey) {
    return res.status(400).json({
        success: false,
        message: "Idempotency-Key header is required",
    });
}
        if (!userId) {
    return res.status(401).json({
        success: false,
        message: "Authentication required"
    });
}
        const { workspaceId } = req.params;
        const { objective } = req.body;
        if(typeof workspaceId!='string'){
            throw new Error("workspaceId not valid")
        }

        const audit = await createAudit({
            workspaceId,
            userId , 
            objective,
            idempotencyKey
        });

       return res.status(202).json({
    success: true,
    message: "Workspace audit queued successfully",
    data: audit,
});

    } catch (error) {
        return res.status(500).json({success:false , error:error})
    }
};


export const getAuditStatusController = async (req: Request , res:Response)=>{
    try{
    const userId = req.user?.userId;
    const {auditId} = req.params;
    if(!userId){
        return res.status(401).json({success:false , message:"auth required"})
    }
    if(!auditId){
        return res.status(400).json({success:false , message:"auditid is required"})
    }

    const audit = await getAuditStatus(String(auditId) , userId);
     return res.status(200).json({
            success: true,
            data: {
                auditId: audit._id,
                workspaceId: audit.workspaceId,
                objective: audit.objective,
                status: audit.status,
                report: audit.report,
                plan: audit.plan,
                findings: audit.findings,
                verifiedFindings: audit.verifiedFindings,
                errors: audit.auditErrors,
                createdAt: audit.createdAt,
                updatedAt: audit.updatedAt,
            },
        });

    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Failed to fetch audit";

        if (message === "Audit not found") {
            return res.status(404).json({
                success: false,
                message,
            });
        }

        if (message === "You are not authorized to access this audit") {
            return res.status(403).json({
                success: false,
                message,
            });
        }

        return res.status(400).json({
            success: false,
            message,
        });
    }
}




