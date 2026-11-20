import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const BASE = API_NATURAL.MAIN_API;

const bitsAuthService = {

  login: async (email, password) => {
    const res = await api.post(`${BASE}/api/rbac/auth/login`, { email, password });
    return res.data;
  },

  verifyTotp: async (userId, code) => {
    const res = await api.post(`${BASE}/api/rbac/auth/verify-totp`, { userId, code });
    return res.data;
  },

  confirmTotpSetup: async (userId, code) => {
    const res = await api.post(`${BASE}/api/rbac/auth/confirm-totp-setup`, { userId, code });
    return res.data;
  },

  saveSession: (data) => {
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify({
      userId:      data.userId,
      email:       data.email,
      username:    data.username,
      fullname:    data.fullname,
      roleId:      data.roleId,
      roleName:    data.roleName,
      permissions: data.permissions || [],
    }));
  },

  saveTempUserId: (userId) => localStorage.setItem("bits_temp_userId", String(userId)),
  getTempUserId:  ()       => localStorage.getItem("bits_temp_userId"),
  clearTempUserId:()       => localStorage.removeItem("bits_temp_userId"),

  getUser:    () => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } },
  getToken:   () => localStorage.getItem("authToken"),
  isLoggedIn: () => !!localStorage.getItem("authToken"),

  logout: () => {
    ["authToken","token","user","bits_temp_userId"].forEach(k => localStorage.removeItem(k));
  },

  isSecurityAdmin: () => {
    try {
      const u = JSON.parse(localStorage.getItem("user"));
      return u?.roleName?.toUpperCase() === "SECURITY_ADMIN";
    } catch { return false; }
  },

  getAllUsers: async () => {
    const res = await api.get(`${BASE}/api/rbac/users`);
    return res.data;
  },

  createUser: async (payload) => {
    const res = await api.post(`${BASE}/api/rbac/users`, payload);
    return res.data;
  },

  // NEW - was called from manageusers.jsx but never defined, so every
  // "edit user -> save" click crashed with "updateUser is not a function".
  updateUser: async (userId, payload) => {
    const res = await api.put(`${BASE}/api/rbac/users/${userId}`, payload);
    return res.data;
  },

  deleteUser: async (userId) => {
    await api.delete(`${BASE}/api/rbac/users/${userId}`);
  },

  getAllRoles: async () => {
    const res = await api.get(`${BASE}/api/rbac/roles`);
    return res.data;
  },

  createRole: async (payload) => {
    const res = await api.post(`${BASE}/api/rbac/roles`, payload);
    return res.data;
  },

  // NEW - was called from manageroles.jsx but never defined, same issue as updateUser.
  updateRole: async (roleId, payload) => {
    const res = await api.put(`${BASE}/api/rbac/roles/${roleId}`, payload);
    return res.data;
  },

  deleteRole: async (roleId) => {
    await api.delete(`${BASE}/api/rbac/roles/${roleId}`);
  },

  getAllPermissions: async () => {
    const res = await api.get(`${BASE}/api/rbac/permissions`);
    return res.data;
  },

  createPermission: async (payload) => {
    const res = await api.post(`${BASE}/api/rbac/permissions`, payload);
    return res.data;
  },

  deletePermission: async (perId) => {
    await api.delete(`${BASE}/api/rbac/permissions/${perId}`);
  },
};

export default bitsAuthService;