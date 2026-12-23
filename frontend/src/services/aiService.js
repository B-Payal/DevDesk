import apiClient from "./apiClient";

export const askRag = async ({ workspaceId, query, topK = 5 }) => {
  const response = await apiClient.post("/api/ai/ask", {
    workspaceId,
    query: query.trim(),
    topK,
  });
  return response.data;
};

export const askWithTools = async ({ workspaceId, query }) => {
  const response = await apiClient.post("/api/ai/ask-tools", {
    workspaceId,
    query: query.trim(),
  });
  return response.data;
};
