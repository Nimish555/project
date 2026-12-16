// Centralized SkillSync API Service

const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const TOKEN_KEY = "skillsync_token";

// Get authentication token
export const getToken = () => {
  try {
    return (
      localStorage.getItem(TOKEN_KEY) ||
      sessionStorage.getItem(TOKEN_KEY)
    );
  } catch {
    return null;
  }
};

// Set authentication token
export const setToken = (token, remember = true) => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);

    if (token) {
      (remember ? localStorage : sessionStorage).setItem(
        TOKEN_KEY,
        token
      );
    }
  } catch {}
};

// API Error Handler
export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

// Common response handler
async function handleResponse(res, auth = true) {
  let data = null;

  try {
    data = await res.json();
  } catch {}

  const token = getToken();

  if (!res.ok) {
    if (res.status === 401 && auth && token) {
      window.dispatchEvent(new Event("skillsync-unauthorized"));
    }

    throw new ApiError(
      data?.message || `Request failed (${res.status})`,
      res.status,
      data?.errors || {}
    );
  }

  return data;
}

// JSON API Request
async function request(
  path,
  { method = "GET", body, auth = true } = {}
) {
  const headers = {};
  const token = getToken();

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;

  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Make sure the backend is running.",
      0
    );
  }

  return handleResponse(res, auth);
}

// File Upload Request
async function uploadRequest(path, formData, auth = true) {
  const headers = {};
  const token = getToken();

  // Browser automatically sets multipart/form-data boundary.
  // Do not manually set Content-Type.

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;

  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Make sure the backend is running.",
      0
    );
  }

  return handleResponse(res, auth);
}

// All API Endpoints
export const api = {

  // Generic request
  call: request,

  // Authentication
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    }),

  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: payload,
      auth: false,
    }),

  // Profile
  getProfile: () => request("/users/profile"),

  updateProfile: (payload) =>
    request("/users/profile", {
      method: "PUT",
      body: payload,
    }),

  // Resume Upload
   uploadResume: (file, jobDescription) => {
  const formData = new FormData();

  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);

  return uploadRequest("/resume/upload", formData);
  },
   
  // Job Analysis - backend endpoint will be implemented next
  analyzeJob: (payload) =>
    request("/jobs/analyze", {
      method: "POST",
      body: payload,
    }),

  // Skill Gap - backend endpoint will be implemented next
  getSkillGap: () => request("/skills/gap"),

  // Progress
  getProgress: () => request("/progress"),
};