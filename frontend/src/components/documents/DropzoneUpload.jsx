import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, UploadCloud } from "lucide-react";
import { uploadDocument } from "../../services/documentService";
import { extractApiError } from "../../services/apiClient";
import { useToast } from "../../hooks/useToast";
import { Button } from "../ui/Button";

const MAX_BYTES = 10 * 1024 * 1024;

export const DropzoneUpload = ({ workspaceId, onUploaded }) => {
  const { toast } = useToast();
  const fileInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState("");

  const validateFile = (file) => {
    if (!file) return "Please select a PDF file.";
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return "Only PDF files (.pdf) are supported.";
    }
    if (file.size > MAX_BYTES) {
      return "File exceeds the 10 MB upload limit.";
    }
    return "";
  };

  const handleFileSelected = (file) => {
    setError("");
    setPhase("idle");
    setProgress(0);
    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleUpload = async () => {
    if (!workspaceId || !selectedFile) return;

    setUploading(true);
    setError("");
    setProgress(0);
    setPhase("uploading");

    try {
      const data = await uploadDocument(workspaceId, selectedFile, (pct) => {
        setProgress(pct);
        if (pct >= 100) {
          setPhase("processing");
        }
      });

      setPhase("done");
      toast.success(
        "Document processed",
        `${selectedFile.name} indexed (${data?.totalChunks ?? 0} chunks).`
      );
      onUploaded?.(data?.document, data?.totalChunks);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setPhase("idle");
      const msg = extractApiError(err, "Document upload failed.");
      setError(msg);
      toast.error("Upload failed", msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur-md p-5 shadow-xs space-y-4">
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors ${
          dragActive
            ? "border-sky-400 bg-sky-50/70"
            : "border-slate-300 bg-slate-50/70 hover:border-indigo-300"
        }`}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-100 to-violet-100 border border-indigo-200 text-indigo-600">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-slate-800">
          Drop a technical PDF here, or{" "}
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="text-indigo-600 hover:text-indigo-500 underline underline-offset-2 cursor-pointer disabled:opacity-50"
          >
            browse files
          </button>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          PDF only · Max 10 MB · Automatically extracted, chunked, and embedded
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelected(file);
          }}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {selectedFile && (
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-5 w-5 text-indigo-600 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!uploading && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setError("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                Clear
              </Button>
            )}
            <Button size="sm" onClick={handleUpload} loading={uploading}>
              {uploading
                ? phase === "processing"
                  ? "Indexing..."
                  : `Uploading ${progress}%`
                : "Upload & Index"}
            </Button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="space-y-1.5" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              {phase === "processing"
                ? "Extracting PDF text, chunking, and generating embeddings..."
                : "Uploading PDF to workspace..."}
            </span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                phase === "processing"
                  ? "bg-gradient-to-r from-sky-500 via-violet-500 to-amber-400 animate-pulse w-full"
                  : "bg-gradient-to-r from-indigo-600 to-sky-500"
              }`}
              style={phase === "uploading" ? { width: `${progress}%` } : undefined}
            />
          </div>
        </div>
      )}

      {!uploading && phase === "done" && (
        <div className="flex items-center gap-2 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>Document uploaded and indexed successfully.</span>
        </div>
      )}
    </div>
  );
};
