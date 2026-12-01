import { searchDocumentsTool } from "./searchDocuments.tool.js";
import { executeSearchDocuments } from "./searchDocuments.executor.js";

const tools = {
    searchDocuments:{
        declaration:searchDocumentsTool,
        execute: executeSearchDocuments
    }
}

export const toolDeclarations = Object.values(tools).map((tool)=>tool.declaration);


export const executeTool = async ( 
    toolName: string,
    args:unknown,
    workspaceId:string
): Promise<unknown>=>{
   if(!Object.hasOwn(tools,toolName)){
    throw new Error(`Unknown tool: ${toolName}`)
   }
   const tool=tools[toolName as keyof typeof tools];
   return tool.execute(args , workspaceId);
}