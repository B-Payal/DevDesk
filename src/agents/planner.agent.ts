import { Type } from "@google/genai";;
import ai from "../config/gemini.js";
import { AuditTask } from "./types/audit.types.js";

const validateAuditPlan = (parsedData: unknown): AuditTask[] => {
    const allowedCategories = [
        "security",
        "consistency",
        "completeness",
        "quality"
    ];

    // Validate the outer structure
    if (
        typeof parsedData !== "object" ||
        parsedData === null ||
        Array.isArray(parsedData) ||
        !("tasks" in parsedData) ||
        !Array.isArray(parsedData.tasks) ||
        parsedData.tasks.length < 3 ||
        parsedData.tasks.length > 8
    ) {
        throw new Error("Invalid audit plan");
    }

    const s = new Set<string>();

    for (const task of parsedData.tasks) {

        // Validate that each task is an object
        if (
            task === null ||
            typeof task !== "object" ||
            Array.isArray(task)
        ) {
            throw new Error("Invalid task");
        }

        // Validate field types
        if (
            typeof task.id !== "string" ||
            typeof task.question !== "string" ||
            typeof task.category !== "string"
        ) {
            throw new Error("Invalid task fields");
        }

        // Validate field values
        if (
            !task.id.trim() ||
            !task.question.trim() ||
            !allowedCategories.includes(task.category)
        ) {
            throw new Error("ID, question and valid category are required");
        }

        // Check for duplicate IDs
        if (s.has(task.id)) {
            throw new Error("Duplicate task ID");
        }

        s.add(task.id);
    }

    return parsedData.tasks as AuditTask[];
};


const plannerSchema = {
    type:Type.OBJECT,
    properties:{
        tasks:{
            type:Type.ARRAY,
            items:{
                type:Type.OBJECT,
                properties:{
                    id:{
                        type:Type.STRING
                    },
                    question:{
                        type:Type.STRING
                    },
                    category:{
                        type:Type.STRING,
                        enum:[
                            "security",
                            "consistency",
                            "completeness",
                            "quality"

                        ]
                    }

                },
                required:["id" , "question" , "category"]
            }
        }
    },
    required:["tasks"]
}


export const planAudit = async (objective: string): Promise<AuditTask[]>=>{
    if(!objective.trim()){
        throw new Error("objective is required")
    }
    const response = await ai.models.generateContent({
        model:"gemini-3.5-flash-lite",
        contents:objective,
        config:{
            systemInstruction:`
                You are an audit planning agent for DevDesk.

                Your job is to convert a user's audit objective
                into specific, actionable investigation tasks.

                Generate between 3 and 8 tasks.

                Each task must:
                - Investigate a specific aspect of the objective.
                - Be independently researchable using workspace documents.
                - Avoid unnecessary overlap with other tasks.
                - Have a concise and clearly defined question.

                Assign each task one category:
                security, consistency, completeness or quality.

                Do not perform the actual audit.
                Only create the investigation plan.

                Generate unique string IDs for each task.
            `,
            responseMimeType:"application/json",
            responseSchema:plannerSchema
        }

    })
    const answer = response.text;
    if(!answer){
        throw new Error("Planner returned empty response")
    }
    const parsed = JSON.parse(answer);
    const result = validateAuditPlan(parsed)
    
    return result as AuditTask[]

}