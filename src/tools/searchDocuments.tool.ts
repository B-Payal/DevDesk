import {Type} from "@google/genai";



export const searchDocumentsTool = {
    name:"searchDocuments",
    description:"Search the documents available in the authorized workspace for information relevant to a user's query. Use this when the user asks a question that requires information from workspace documents.",
    parameters:{
        type:Type.OBJECT,
        properties:{
            query:{
                type:Type.STRING,
                description:
                 "A specific search query describing the information to find in workspace documents."
                    
            }
        },
            required:["query"]

        
    }
}




