export interface AuditEvidence {
    text: string;
    documentId: string;
    chunkIndex: number;
}

export interface AuditTask{
    id: string;
    question:string;
    category:"security" | "consistency" | "completeness" | "quality"
}

export interface ResearchResult{
    taskId:string;
    evidence: AuditEvidence[]
}

export interface AuditFinding {
    id:string,
    title:string,
    description:string,
    severity: "low" | "medium" | "high",
    evidence :AuditEvidence[]
}

export interface AuditState{
    auditId:string,
    workspaceId: string,
    objective:string,
    plan: AuditTask[],
    researchResults:ResearchResult[],
    findings:AuditFinding[],
    verifiedFindings:AuditFinding[],
    report: string | null
    errors: AuditTaskError[]
}

export interface AnalystFindings{
    title: string,
    description: string , 
    severity: "low"|"medium"|"high",
    evidenceIndices:number[]
}

export interface VerificationDecision {
    findingId: string;
    status: "accepted" | "rejected";
    reason: string;
}

export interface VerificationResponse {
    decisions: VerificationDecision[];
}


export interface ReportRecommendation {
    findingId: string;
    recommendation: string;
}

export interface ReportContent {
    summary: string;
    recommendations: ReportRecommendation[];
}

export interface AuditTaskError{
    taskId: string | null;
    stage:"research" | "analysis" | "verification" | "planning" | "report" | "worker";
    error: string;
}