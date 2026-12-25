import type { Request, Response, NextFunction } from "express";
import { createAudit } from "../services/audit.service.js";

export const createAuditController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user?.userId;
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
            objective
        });

        res.status(201).json({
            success: true,
            message: "Workspace audit completed successfully",
            data: audit
        });

    } catch (error) {
        return res.status(500).json({success:false , error:error})
    }
};