import Chunk from "../models/chunk.model.js";
import { generateQueryEmbedding } from "./embedding.service.js";
import mongoose from "mongoose";

export interface SemanticSearchResult {
    documentId: mongoose.Types.ObjectId;
    workspaceId: mongoose.Types.ObjectId;
    chunkIndex: number;
    text: string;
    score: number;
}

export const semanticSearch = async(query: string , workspaceId: mongoose.Types.ObjectId , limit: number=5)=>{
    const embeddedQuery=await generateQueryEmbedding(query);
    const results=await Chunk.aggregate<SemanticSearchResult>([
        {
            "$vectorSearch":{
                index:"devdesk_vector_index",
                path:"embedding",
                queryVector:embeddedQuery,
                numCandidates:limit*10,
                limit:limit,
                filter:{
                    workspaceId:workspaceId
                }

            }
        },
        {"$project":{
            _id:1,
            documentId:1,
            workspaceId:1,
            chunkIndex:1,
            text:1,
            score:{
                $meta:"vectorSearchScore"
            }
        }}
    ])
    return results;
}