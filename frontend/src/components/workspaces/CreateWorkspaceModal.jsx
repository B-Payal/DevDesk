import { useEffect, useState } from "react";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { useWorkspace } from "../../hooks/useWorkspace";
import { extractApiError } from "../../services/apiClient";

export const CreateWorkspaceModal = ({ open, onClose }) => {
  const { createWorkspace } = useWorkspace();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setError("");
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Workspace name is required.");
      return;
    }
    if (trimmed.length < 2) {
      setError("Workspace name must be at least 2 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await createWorkspace({ name: trimmed });
      onClose();
    } catch (err) {
      setError(extractApiError(err, "Failed to create workspace"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create workspace"
      description="Organize technical documents, RAG queries, and engineering audits."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Workspace name"
          placeholder="e.g. Core Auth Platform"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
          autoFocus
        />
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={submitting}>
            Create workspace
          </Button>
        </div>
      </form>
    </Modal>
  );
};
