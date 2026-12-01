import { runToolCalling, safelyExecuteTool } from "../services/toolCalling.service.js";
import { Request , Response } from "express";
import Workspace from "../models/workspace.model.js";
import { Await } from "react-router-dom";

export const ToolCallingController = async (req: Request , res: Response)=>{
    try{
    if(!req.user){
        throw new Error("authentication needed")
    }
    const {query , workspaceId} = req.body;
    if(!query.trim() || !workspaceId.trim() || typeof query!="string" || typeof workspaceId!="string"){
        return res.status(400).json({success:false , message:"valid query and workspace ID required"})
    }
    const exists = await Workspace.findOne({_id:workspaceId , "members.userId":req.user.userId});
    if(!exists){
        return res.status(401).json({success:false , message:"workspace doesn't exist or permission denied"})
    }
    const answer = await runToolCalling({query:query.trim() , workspaceId});
    return res.status(200).json({
        message:"answered successfully",
        data:{
            query,
            answer
        }
    })}catch(err){
          console.error("Tool calling controller error:", err);

        return res.status(500).json({
            message: "Failed to generate answer"
        });
        

    }




}