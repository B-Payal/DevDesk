import { semanticSearch } from "../services/semanticSearch.js";
import { AuditTask , ResearchResult , AuditEvidence } from "./types/audit.types.js";
import mongoose from "mongoose";



export const researchTask = async (task: AuditTask , workspaceId: string): Promise<ResearchResult>=>{
    const objectWorkspaceId = new mongoose.Types.ObjectId(workspaceId);
    const result = await semanticSearch(task.question , objectWorkspaceId , 5);
    const transformed: AuditEvidence[] = result.map((r)=>({
     text:r.text,
     documentId:r.documentId.toString(),
     chunkIndex:r.chunkIndex
    }));
    return {taskId:task.id ,
        evidence:transformed
    } 


}