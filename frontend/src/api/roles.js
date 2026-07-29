import api from "./dotnetAxios";

// POST /api/roles -> { id, name, description, createdAt }
export const createRole = (name, description) =>
  api.post("/roles", { name, description }).then((r) => r.data);

// GET /api/roles -> [{ id, name, description, createdAt }]
export const getAllRoles = () => api.get("/roles").then((r) => r.data);

// POST /api/roles/assign-role -> { name, email, roles: [] }
export const assignRole = (email, roleName) =>
  api.post("/roles/assign-role", { email, roleName }).then((r) => r.data);

// POST /api/roles/remove-role -> { name, email, roles: [] }
export const removeRole = (email, roleName) =>
  api.post("/roles/remove-role", { email, roleName }).then((r) => r.data);

// GET /api/roles/user/{email} -> { name, email, roles: [] }
export const getUserRoles = (email) =>
  api.get(`/roles/user/${encodeURIComponent(email)}`).then((r) => r.data);
