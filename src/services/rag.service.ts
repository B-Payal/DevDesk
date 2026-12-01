import mongoose from "mongoose";
import { semanticSearch } from "../services/semanticSearch.js";
import { generateAnswer } from "./generation.service.js";

export interface RagInput{
    workspaceId: string;
    query: string;
    topK?:number
}

export interface RetrievedChunk{
    text: string;
    documentId: string;
    chunkIndex: number;

}

export interface RagContext{
    query: string;
    context: string;
    sources: RetrievedChunk[];
}
export interface RagAnswer {
    query: string;
    answer: string;
    sources: RetrievedChunk[];
}

const buildContext = (chunks: RetrievedChunk[]): string => {
    return chunks
        .map((chunk, index) => {
            return `[Source ${index + 1}]\n${chunk.text}`;
        })
        .join("\n\n");
};

export const retrieveRagContext = async ({
    workspaceId , query , topK=5
}: RagInput): Promise<RagContext>=>{
    if(!query.trim()){
        throw new Error("Query cannot be empty")
    }
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        throw new Error("Invalid workspace ID");
    }

    const workspaceObjectId = new mongoose.Types.ObjectId(workspaceId);

    const chunks = await semanticSearch(
        query,
        workspaceObjectId,
        topK
    );
    const sources: RetrievedChunk[] = chunks.map((chunk) => ({
        text: chunk.text,
        documentId: chunk.documentId.toString(),
        chunkIndex: chunk.chunkIndex
    }));
    const context = buildContext(sources);

    return {
        query,
        context,
        sources
    };



} 


export const askDevDesk = async (
    input: RagInput
): Promise<RagAnswer> => {

    const ragContext = await retrieveRagContext(input);

    if (ragContext.sources.length === 0) {
        return {
            query: input.query,
            answer: "I couldn't find relevant information in the documents available in this workspace.",
            sources: []
        };
    }

    const generation = await generateAnswer({
        query: ragContext.query,
        context: ragContext.context
    });

    return {
        query: ragContext.query,
        answer: generation.answer,
        sources: ragContext.sources
    };
};