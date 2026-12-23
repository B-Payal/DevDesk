// import ai from "../config/gemini.js";

// const EMBEDDING_MODEL="gemini-embedding-2";
// const EMBEDDING_DIMENSIONS=768;


// export const generateEmbeddings = async (text: string , taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT"): Promise<number[]>=>{
//     if(!text.trim){
//         throw new Error("cant generate embedding for empty text")
//     }
//     const result = await ai.models.embedContent({
//         model:EMBEDDING_MODEL,
//         contents:text,
//         config:{
//             outputDimensionality:EMBEDDING_DIMENSIONS,
//             taskType
//         }

//     })

//     const embedding=result.embeddings?.[0]?.values;
//     if(!embedding || embedding.length!=EMBEDDING_DIMENSIONS){
//         throw new Error("invalid embedding returned by gemini")
//     }

//     return embedding;

// }

// export const generateDocumentEmbeddings = async (chunks: string[] ): Promise<number[][]>=>{
//     const embeddings: number[][]=[];
//     for(const chunk of chunks){
//         const embedding = await generateEmbeddings(chunk ,"RETRIEVAL_DOCUMENT");
//         embeddings.push(embedding) 
//     }
//     return embeddings;

// }








// import ai from "../config/gemini.js";
// import pLimit from "p-limit";

// const EMBEDDING_MODEL="gemini-embedding-2";
// const EMBEDDING_DIMENSIONS=768;

// const MAX_RETRIES=3;
// const CONCURRENCY=4;

// const limit = pLimit(CONCURRENCY);

// const wait = (ms: number)=>{
//     return new Promise((resolve)=>setTimeout(resolve , ms));

// }


// const isRetryableError = (error: unknown): boolean=>{
//     const err=error as {
//         status?:number;
//         code?:string
//     }

//     if(err.status==429 || (err.status!=undefined && err.status>=500)){
//         return true
//     }

//     const retryableCodes=[
//     "ECONNRESET",
//     "ETIMEDOUT",
//     "ECONNREFUSED",
//     "EPIPE",
//   ];
//   return retryableCodes.includes(err.code ?? "");
// }

// const embedWithRetry=async (text:string  , taskType:"RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT"): Promise<number[]>=>{
//     for(let attempt=0;attempt<=MAX_RETRIES;attempt++){
//         try {
//             const response=await ai.models.embedContent(
//                 {
//                     model:EMBEDDING_MODEL,
//                 contents:text,
//                 config:{
//                     outputDimensionality:EMBEDDING_DIMENSIONS,
//                     taskType
//                 }
//                 }
//             )
//              const embedding  =response.embeddings?.[0]?.values;
//              if(!embedding || embedding.length!=EMBEDDING_DIMENSIONS){
//                 throw new Error("Invalid embedding returned from gemini")
              
//              }
//                return embedding;
//         } catch (error) {
//             if(attempt==MAX_RETRIES || !isRetryableError(error)){
//                 throw error;
//             }
//             const delay = 1000*2*attempt;
//              console.warn(
//         `Embedding attempt ${attempt + 1} failed. Retrying in ${delay}ms`
//       );
//       await wait(delay);

            
//         }

//     }
//     throw new Error("Embedding generation failed");
// }


// export const generateEmbeddings = async (text:string): Promise<number[]>=>{
//     if(!text.trim()){
//         throw new Error("empty text cannot be embedded")
//     }
//     const embedding= await embedWithRetry(text);
//     return embedding;
// }

// export const generateDocumentEmbeddings = async (chunks: string[]): Promise<number[][]>=>{
//     return Promise.all(chunks.map((chunk)=>limit(()=>embedWithRetry(chunk , "RETRIEVAL_DOCUMENT"))))

// }







import ai from "../config/gemini.js";
import { createHash } from "node:crypto";
import {getCache , setCache} from "./cache.service.js";

const EMBEDDING_DIMENSIONS=768;
const EMBEDDING_MODEL='gemini-embedding-2'

const BATCH_SIZE=16;
const MAX_RETRY=3;

const inFlightEmbeddings = new Map<string, Promise<number[]>>();

const wait = (ms: number)=>{
    return new Promise((resolve)=>setTimeout(resolve , ms));
}

const getStatus = (error: unknown): number| undefined=>{
    return (error as {status?: number})?.status

}

const getRetryDelay = (error: unknown , attempt: number): number =>{
    const message=String((error as {message?: string})?.message ?? error);
    
       const match = message.match(/retry in (\d+(?:\.\d+)?)s/i);
       if(match){
        return Math.ceil(Number(match[1])*1000)+1000;
       }
       return 1000 * 2 ** attempt;
    
}

const isRetryable = (error: unknown):boolean=>{
    const status=getStatus(error);
    if (status === 429 || (status !== undefined && status >= 500)) {
    return true;
  }

  const code = (error as { code?: string })?.code;

  return [
    "ECONNRESET",
    "ETIMEDOUT",
    "ECONNREFUSED",
    "EPIPE",
  ].includes(code ?? "");
}

const QUERY_EMBEDDING_TTL = 60 * 60 * 24;


export const generateQueryEmbedding = async (
    query: string
): Promise<number[]> => {

    if (!query.trim()) {
        throw new Error("Embedding cannot be generated for empty text");
    }

    const normalizedQuery = query.trim().replace(/\s+/g, " ");

    const hash = createHash("sha256")
        .update(normalizedQuery)
        .digest("hex");

    const cacheKey =
        `devdesk:query-embedding:${EMBEDDING_MODEL}:${EMBEDDING_DIMENSIONS}:${hash}`;

    // 1. Check Redis cache
    try {
        const cached = await getCache(cacheKey);

        if (cached) {
            const embedding = JSON.parse(cached);

            if (
                Array.isArray(embedding) &&
                embedding.length === EMBEDDING_DIMENSIONS &&
                embedding.every(
                    (value: unknown) =>
                        typeof value === "number" &&
                        Number.isFinite(value)
                )
            ) {
                console.log("Query embedding cache HIT");
                return embedding;
            }
        }
    } catch (error) {
        console.warn("Redis cache read failed. Falling back to Gemini.");
    }

    console.log("Query embedding cache MISS");

    // 2. Check whether another request is generating this embedding
    const existingPromise = inFlightEmbeddings.get(cacheKey);

    if (existingPromise) {
        console.log("Embedding already in progress. Waiting...");
        return existingPromise;
    }

    // 3. Create the shared Gemini generation Promise
    const embeddingPromise = (async (): Promise<number[]> => {

        const response = await ai.models.embedContent({
            model: EMBEDDING_MODEL,
            contents: normalizedQuery,
            config: {
                outputDimensionality: EMBEDDING_DIMENSIONS,
                taskType: "RETRIEVAL_QUERY"
            }
        });

        const embedding = response.embeddings?.[0]?.values;

        if (
            !embedding ||
            embedding.length !== EMBEDDING_DIMENSIONS
        ) {
            throw new Error("Invalid embedding returned");
        }

        // 4. Store in Redis
        try {
            await setCache(
                cacheKey,
                JSON.stringify(embedding),
                QUERY_EMBEDDING_TTL
            );
        } catch (error) {
            console.warn(
                "Redis cache write failed. Continuing without cache."
            );
        }

        return embedding;
    })();

    // 5. Register Promise so concurrent requests can reuse it
    inFlightEmbeddings.set(cacheKey, embeddingPromise);

    // 6. Wait for result and clean up
    try {
        return await embeddingPromise;
    } finally {
        if (inFlightEmbeddings.get(cacheKey) === embeddingPromise) {
            inFlightEmbeddings.delete(cacheKey);
        }
    }
};



export const generateDocumentEmbeddings = async(chunks: string[]): Promise<number[][]>=>{
    if(chunks.length==0) return [];
    const allEmbeddings: number[][] = [];


    for (let start=0; start<chunks.length;start+=BATCH_SIZE){
        const batch = chunks.slice(start ,start+BATCH_SIZE);
        let batchEmbeddings:number[][]| undefined;
        
        for(let attempt=0;attempt<=MAX_RETRY;attempt++){
            try {
                const response = await ai.models.embedContent({
                    model:EMBEDDING_MODEL,
                   contents: batch.map((chunk) => ({
  parts: [{ text: chunk }],
})),
                    config:{
                        outputDimensionality:EMBEDDING_DIMENSIONS,
                        taskType:"RETRIEVAL_DOCUMENT"
                    }

                })
                const values = response.embeddings?.map((embedding)=>embedding.values)
                if(!values|| values.length!=batch.length || values.some((v)=>!v || v.length!=EMBEDDING_DIMENSIONS)){
                    throw new Error("Incomplete or invalid batch embeddings")
                }
                batchEmbeddings = values as number[][];
                break;
                
            } catch (error) {
                if(!isRetryable(error) || attempt==MAX_RETRY){
                    throw error
                }
                const delay = getRetryDelay(error , attempt);
                console.warn(
          `Embedding batch failed. Retry ${attempt + 1}/${MAX_RETRY} in ${delay}ms`
        );

        await wait(delay);

                
            }

        }
        if(!batchEmbeddings){
             throw new Error("Batch embedding generation failed");

        }
        allEmbeddings.push(...batchEmbeddings);
           console.log(
      `Embedded ${Math.min(start + batch.length, chunks.length)}/${chunks.length} chunks`
    );

    }
    return allEmbeddings;


}