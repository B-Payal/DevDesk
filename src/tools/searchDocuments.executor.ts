import mongoose from "mongoose";
import { semanticSearch } from "../services/semanticSearch.js";
import Workspace from "../models/workspace.model.js";


export interface SearchDocumentsResult{
    query:string;
    results:{
        text: string , 
        documentId: string,
        chunkIndex: number,
        score?:number
    }[]

}


export const executeSearchDocuments= async (args: unknown , workspaceId: string): Promise<SearchDocumentsResult>=>{
   

   
    if(typeof args!="object" || args===null || !("query" in args)){
        throw new Error("Invalid tool argument")

    } 
    const query = args.query;
    if(typeof query!="string" || !query.trim()){
        throw new Error("Invalid User query , must be non-empty string")

    }

    if(query.length>1000){
        throw new Error("Query is too long")
    }
    if(!mongoose.Types.ObjectId.isValid(workspaceId)){
        throw new Error("invalid workspace id")
    }

    const workspaceObjectId = new mongoose.Types.ObjectId(workspaceId);
    const chunks = await semanticSearch(query ,workspaceObjectId , 5);
  

    return {
        query:query,
         results:chunks.map((chunk)=>({
                text:chunk.text,
                documentId:chunk.documentId.toString(),
                chunkIndex:chunk.chunkIndex,
                score:chunk.score
            }))
        
    
    }

}
