import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContext";
import { ToastContext } from "./ToastContext";
import { extractApiError } from "../services/apiClient";
import {
  addWorkspaceMember,
  createWorkspace as createWorkspaceApi,
  getMyWorkspaces,
} from "../services/workspaceService";

export const WorkspaceContext = createContext(null);

const ACTIVE_WORKSPACE_KEY = "devdesk_active_workspace_id";

export const WorkspaceProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const { toast } = useContext(ToastContext);

  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() =>
    localStorage.getItem(ACTIVE_WORKSPACE_KEY)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionDocsByWorkspace, setSessionDocsByWorkspace] = useState({});

  const fetchWorkspaces = useCallback(async () => {
    if (!isAuthenticated) {
      setWorkspaces([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getMyWorkspaces();
      const list = Array.isArray(data?.workspaces) ? data.workspaces : [];
      setWorkspaces(list);

      setActiveWorkspaceId((currentId) => {
        if (currentId && list.some((w) => w._id === currentId)) {
          return currentId;
        }
        const fallbackId = list[0]?._id || null;
        if (fallbackId) {
          localStorage.setItem(ACTIVE_WORKSPACE_KEY, fallbackId);
        } else {
          localStorage.removeItem(ACTIVE_WORKSPACE_KEY);
        }
        return fallbackId;
      });
    } catch (err) {
      const message = extractApiError(err, "Failed to load workspaces");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
    } else {
      setWorkspaces([]);
      setSessionDocsByWorkspace({});
      setError(null);
    }
  }, [isAuthenticated, fetchWorkspaces]);

  const selectWorkspace = useCallback((workspaceId) => {
    setActiveWorkspaceId(workspaceId);
    if (workspaceId) {
      localStorage.setItem(ACTIVE_WORKSPACE_KEY, workspaceId);
    } else {
      localStorage.removeItem(ACTIVE_WORKSPACE_KEY);
    }
  }, []);

  const createWorkspace = useCallback(
    async ({ name }) => {
      const data = await createWorkspaceApi({ name });
      const created = data?.workspace;
      await fetchWorkspaces();
      if (created?._id) {
        selectWorkspace(created._id);
      }
      toast.success("Workspace created", `"${name.trim()}" is ready.`);
      return created;
    },
    [fetchWorkspaces, selectWorkspace, toast]
  );

  const inviteMember = useCallback(
    async (workspaceId, { email }) => {
      const data = await addWorkspaceMember(workspaceId, { email });
      await fetchWorkspaces();
      toast.success("Member added", `${email.trim().toLowerCase()} joined the workspace.`);
      return data;
    },
    [fetchWorkspaces, toast]
  );

  const recordSessionDocument = useCallback((workspaceId, doc, totalChunks) => {
    if (!workspaceId || !doc) return;
    setSessionDocsByWorkspace((prev) => {
      const existing = prev[workspaceId] || [];
      return {
        ...prev,
        [workspaceId]: [{ ...doc, totalChunks }, ...existing],
      };
    });
  }, []);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w._id === activeWorkspaceId) || workspaces[0] || null,
    [workspaces, activeWorkspaceId]
  );

  const activeSessionDocuments = useMemo(
    () => (activeWorkspace ? sessionDocsByWorkspace[activeWorkspace._id] || [] : []),
    [activeWorkspace, sessionDocsByWorkspace]
  );

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId: activeWorkspace?._id || null,
        loading,
        error,
        fetchWorkspaces,
        selectWorkspace,
        createWorkspace,
        inviteMember,
        recordSessionDocument,
        activeSessionDocuments,
        sessionDocsByWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};
