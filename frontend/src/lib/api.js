import axios from "axios";

/**
 * Shared hosting uses same-origin `/api` (PHP).
 * Locally set REACT_APP_BACKEND_URL=http://localhost:8001 for FastAPI.
 */
const BACKEND_URL = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
export const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

export const api = axios.create({
  baseURL: API,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("lt_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ---- Leads ---- */

export async function createLead(payload) {
  const { data } = await api.post("/leads", payload);
  return data;
}

/* ---- Admin auth & leads ---- */

export async function adminLogin(email, password) {
  const { data } = await api.post("/admin/login", { email, password });
  return data;
}

export async function fetchLeads(q = "") {
  const { data } = await api.get("/admin/leads", { params: q ? { q } : {} });
  return data;
}

export async function fetchStats() {
  const { data } = await api.get("/admin/leads/stats");
  return data;
}

export async function deleteLead(id) {
  const { data } = await api.delete(`/admin/leads/${id}`);
  return data;
}

/* ---- Admin blog ---- */

export async function fetchAdminPosts() {
  const { data } = await api.get("/admin/blog/posts");
  return data;
}

export async function createPost(payload) {
  const { data } = await api.post("/admin/blog/posts", payload);
  return data;
}

export async function updatePost(id, payload) {
  const { data } = await api.put(`/admin/blog/posts/${id}`, payload);
  return data;
}

export async function deletePost(id) {
  const { data } = await api.delete(`/admin/blog/posts/${id}`);
  return data;
}

/* ---- Case studies ---- */

export async function fetchCaseStudies() {
  const { data } = await api.get("/case-studies");
  return data;
}

export async function fetchCaseStudy(slug) {
  const { data } = await api.get(`/case-studies/${slug}`);
  return data;
}

export async function fetchAdminCaseStudies() {
  const { data } = await api.get("/admin/case-studies");
  return data;
}

export async function createCaseStudy(payload) {
  const { data } = await api.post("/admin/case-studies", payload);
  return data;
}

export async function updateCaseStudy(slug, payload) {
  const { data } = await api.put(`/admin/case-studies/${slug}`, payload);
  return data;
}

export async function deleteCaseStudy(slug) {
  const { data } = await api.delete(`/admin/case-studies/${slug}`);
  return data;
}

/* ---- Newsletter ---- */

export async function subscribeNewsletter(payload) {
  const { data } = await api.post("/newsletter/subscribe", payload);
  return data;
}
