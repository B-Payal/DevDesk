import apiClient from "./apiClient";

export const getMyWorkspaces = async () => {
  const response = await apiClient.get("/api/workspaces");
  return response.data;
};

export const createWorkspace = async ({ name }) => {
  const response = await apiClient.post("/api/workspaces", {
    name: name.trim(),
  });
  return response.data;
};

export const addWorkspaceMember = async (workspaceId, { email }) => {
  const response = await apiClient.post(
    `/api/workspaces/${workspaceId}/members`,
    {
      email: email.trim().toLowerCase(),
    }
  );
  return response.data;
};
