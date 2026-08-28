import { auth } from "./firebase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export async function apiRequest(path, options = {}, needsAuth = false) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };

  if (needsAuth) {
    const user = auth.currentUser;
    if (!user) throw new Error("Please log in first.");
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_URL}${path}`, { ...options, headers, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Something went wrong. Please try again.");
    return data;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Request timed out. Please try again.", { cause: error });
    throw new Error(error.message || "Something went wrong. Please try again.", { cause: error });
  } finally {
    clearTimeout(timeout);
  }
}

export const projectId = (project) => project?._id || project?.id;
