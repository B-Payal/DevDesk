/**
 * Audit service contract aligned with backend `src/agents/types/audit.types.ts`
 * and `src/orchestrators/audit.orchestrator.ts`.
 *
 * Backend HTTP routes for audits are not mounted yet in `src/app.ts`.
 * Once an audit route is added on the backend, wire `runWorkspaceAudit` here.
 */

export const AUDIT_ENDPOINT_AVAILABLE = false;

export const runWorkspaceAuditRequest = async () => {
  throw new Error(
    "Engineering Audit HTTP endpoint is not yet exposed on the backend. Connect an audit route to `runWorkspaceAudit` in `src/orchestrators/audit.orchestrator.ts`."
  );
};
