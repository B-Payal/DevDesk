import { randomUUID } from "node:crypto";

import { planAudit } from "../agents/planner.agent.js";
import { researchTask } from "../agents/research.agent.js";
import { analyzeEvidence } from "../agents/analyst.agent.js";
import { verifyFindings } from "../agents/verification.agent.js";
import { generateAuditReport } from "../agents/report.agent.js";

import type {
    AuditState,
    ResearchResult,
    AuditFinding
} from "../agents/types/audit.types.js";


const initializeAuditState = (
    objective: string,
    workspaceId: string
): AuditState => {
    return {
        auditId: randomUUID(),
        workspaceId,
        objective,
        plan: [],
        researchResults: [],
        findings: [],
        verifiedFindings: [],
        report: null,
        errors: []
    };
};


const getErrorMessage = (error: unknown): string=>{
    if(error instanceof Error){
        return error.message;
    }   
    return "An unknown error occurred"
}



export const runWorkspaceAudit = async (
    objective: string,
    workspaceId: string
): Promise<AuditState> => {

    const state = initializeAuditState(
        objective,
        workspaceId
    );

    try{

    // Stage 1: Planning
    state.plan = await planAudit(objective);
    }catch(error){
        state.errors.push({
            taskId: null,
            stage: "planning",
            error: getErrorMessage(error)
        })
        return state;
    }


    // Stage 2: Research + Analysis + Verification
    for (const task of state.plan) {
        //research
        let research : ResearchResult;

        try{
            research=await researchTask(
                task , 
                state.workspaceId
            )
            state.researchResults.push(research);
        }catch(error){
            console.error(`Error occurred while researching task ${task.id}:`, error);
            (state.errors ??= []).push({
                taskId: task.id,
                stage: "research",
                error: getErrorMessage(error)
            });
            continue; // Skip to the next task if research fails
        }
        let findings : AuditFinding[];
        try{

        // Analysis
        findings = await analyzeEvidence(
            task,
            research
        );

        state.findings.push(...findings);}
        catch(error){
              (state.errors ??= []).push({
                taskId: task.id,
                stage: "analysis",
                error: getErrorMessage(error)
            });
            continue; 

        

        }

        try{


        // Verification
        const verified = await verifyFindings(
            task,
            research,
            findings
        );

        state.verifiedFindings.push(...verified);
    }catch(error){
        (state.errors ??= []).push({
            taskId: task.id,
            stage: "verification",
            error: getErrorMessage(error)
        });
        continue;
    }
}



    // Stage 3: Report Generation
    try{
    state.report = await generateAuditReport(
        state.objective,
        state.verifiedFindings
    );
}catch(error){
    state.errors.push({
        taskId: null,
        stage: "report",
        error: getErrorMessage(error)
    })
}



    return state;
};