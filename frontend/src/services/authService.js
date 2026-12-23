import apiClient from "./apiClient";

export const loginUser = async ({ email, password }) => {
  const response = await apiClient.post("/api/auth/login", {
    email: email.trim(),
    password,
  });
  return response.data;
};

export const registerUser = async ({ name, email, password }) => {
  const response = await apiClient.post("/api/auth/register", {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  });
  return response.data;
};
