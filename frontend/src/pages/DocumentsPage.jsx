import { useState } from "react";
import { FileText, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../hooks/useWorkspace";
import { DropzoneUpload } from "../components/documents/DropzoneUpload";
import { DocumentDetailDrawer } from "../components/documents/DocumentDetailDrawer";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";

const STATUS_BADGE = {
  processed: "emerald",
  processing: "amber",
  uploaded: "cyan",
  failed: "rose",
};

export const DocumentsPage = () => {
  const {
    activeWorkspace,
    loading,
    error,
    fetchWorkspaces,
    recordSessionDocument,
    activeSessionDocuments,
  } = useWorkspace();

  const [selectedDoc, setSelectedDoc] = useState(null);

  if (loading && !activeWorkspace) {
    return <LoadingState label="Loading workspace..." />;
  }

  if (error && !activeWorkspace) {
    return <ErrorState message={error} onRetry={fetchWorkspaces} />;
  }

  if (!activeWorkspace) {
    return (
      <EmptyState
        icon={FileText}
        title="Select or create a workspace first"
        description="Documents belong to a workspace. Create a workspace before uploading PDFs."
        action={
          <Link to="/workspaces">
            <Button size="sm">Go to Workspaces</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Documents
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload technical PDFs to{" "}
            <span className="text-slate-900 font-medium">
              {activeWorkspace.name}
            </span>{" "}
            for semantic search and RAG.
          </p>
        </div>
        <Badge variant="neutral" className="w-fit font-mono">
          POST /api/documents/:workspaceId/upload
        </Badge>
      </div>

      <DropzoneUpload
        workspaceId={activeWorkspace._id}
        onUploaded={(doc, totalChunks) =>
          recordSessionDocument(activeWorkspace._id, doc, totalChunks)
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-slate-700">
        <Info className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
        <p className="leading-relaxed">
          Documents uploaded in this browser session appear below immediately after indexing. Listing previously uploaded documents and deleting documents are not yet available because{" "}
          <code className="font-mono text-sky-800">
            GET /api/documents/:workspaceId
          </code>{" "}
          and{" "}
          <code className="font-mono text-sky-800">
            DELETE /api/documents/:workspaceId/:documentId
          </code>{" "}
          are not mounted on the backend yet.
        </p>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-slate-900">
              Uploaded Documents (Current Session)
            </h2>
            <p className="text-xs text-slate-500">
              Click any document to inspect extracted text and chunk metadata
            </p>
          </div>
          <Badge variant="neutral">{activeSessionDocuments.length} files</Badge>
        </CardHeader>
        <CardContent>
          {activeSessionDocuments.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents uploaded in this session"
              description="Upload a PDF above to extract text, create vector chunks, and inspect its details."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="pb-3 pr-4">Document</th>
                    <th className="pb-3 pr-4">Pages</th>
                    <th className="pb-3 pr-4">Chunks</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Uploaded</th>
                    <th className="pb-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeSessionDocuments.map((doc) => (
                    <tr
                      key={doc._id}
                      onClick={() => setSelectedDoc(doc)}
                      className="group cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 text-sky-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="truncate max-w-[260px] text-xs font-medium text-slate-900 group-hover:text-indigo-700">
                              {doc.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400 truncate max-w-[220px]">
                              {doc._id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {doc.totalPages ?? 0}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {doc.totalChunks ?? "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={STATUS_BADGE[doc.status] || "neutral"}>
                          {doc.status || "processed"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500">
                        {doc.createdAt
                          ? new Date(doc.createdAt).toLocaleString()
                          : "Just now"}
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoc(doc);
                          }}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <DocumentDetailDrawer
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />
    </div>
  );
};
