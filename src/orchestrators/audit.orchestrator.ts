import { randomUUID } from "node:crypto";

import { planAudit } from "../agents/planner.agent.js";
import { researchTask } from "../agents/research.agent.js";
import { analyzeEvidence } from "../agents/analyst.agent.js";
import { verifyFindings } from "../agents/verification.agent.js";
import { generateAuditReport } from "../agents/report.agent.js";

import type { AuditState } from "../agents/types/audit.types.js";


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
        report: null
    };
};



export const runWorkspaceAudit = async (
    objective: string,
    workspaceId: string
): Promise<AuditState> => {

    const state = initializeAuditState(
        objective,
        workspaceId
    );

    // Stage 1: Planning
    state.plan = await planAudit(objective);


    // Stage 2: Research + Analysis + Verification
    for (const task of state.plan) {

        // Research
        const research = await researchTask(
            task,
            state.workspaceId
        );

        state.researchResults.push(research);


        // Analysis
        const findings = await analyzeEvidence(
            task,
            research
        );

        state.findings.push(...findings);


        // Verification
        const verified = await verifyFindings(
            task,
            research,
            findings
        );

        state.verifiedFindings.push(...verified);
    }


    // Stage 3: Report Generation
    state.report = await generateAuditReport(
        state.objective,
        state.verifiedFindings
    );


    return state;
};