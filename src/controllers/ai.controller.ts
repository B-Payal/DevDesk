import { Request , Response} from "express";
import mongoose from "mongoose";

import Workspace from "../models/workspace.model.js";
import { askDevDesk } from "../services/rag.service.js";

export const askDevDeskController =async (req: Request , res:Response)=>{
    try {
        const {workspaceId , query , topK}=req.body;
          if (!workspaceId || !query) {
            return res.status(400).json({
                message: "workspaceId and query are required"
            });
        }

        if (typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                message: "Query must be a non-empty string"
            });
        }
         if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({
                message: "Invalid workspaceId"
            });
        }

        // 2. Validate topK
        if (
            topK !== undefined &&
            (!Number.isInteger(topK) || topK < 1 || topK > 10)
        ) {
            return res.status(400).json({
                message: "topK must be an integer between 1 and 10"
            });
        }
         if (!req.user?.userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const userId = req.user.userId;

        // 4. Verify workspace membership
        const workspace = await Workspace.findOne({
            _id: workspaceId,
            "members.userId": userId
        });
        if (!workspace) {
            return res.status(403).json({
                message: "You don't have access to this workspace"
            });
        }

        // 5. Run RAG
        const result = await askDevDesk({
            workspaceId,
            query: query.trim(),
            topK
        });
           return res.status(200).json({
            message: "Answer generated successfully",
            data: result
        });


        
    } catch (error) {
         console.error("askDevDeskController error:", error);

        return res.status(500).json({
            message: "Failed to generate answer"
        });
        
    }
}