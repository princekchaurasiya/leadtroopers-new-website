import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("lt_admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function createLead(payload) {
  const { data } = await api.post("/leads", payload);
  return data;
}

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
