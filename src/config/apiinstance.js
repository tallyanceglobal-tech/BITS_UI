import axios from "axios";
import API_NATURAL from "./api";

const api = axios.create({
  baseURL: `${API_NATURAL.MAIN_API}`
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Endpoints that are intentionally public (see SecurityConfig permitAll /
// JwtAuthenticationFilter bypass list on the backend). A 401 from one of
// these is a normal business response (bad password, wrong TOTP code,
// expired reset link, etc.) handled by the calling component's own
// catch block — it must NOT trigger a global logout/redirect.
const PUBLIC_AUTH_PATHS = [
  "/api/rbac/auth",
  "/api/login",
  "/api/register",
  "/api/verify",
  "/api/resend",
  "/api/forgot-password",
  "/api/reset-password",
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    if (status === 401) {
      const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((p) => url.includes(p));

      if (!isPublicAuthCall) {
        // This was a call to a protected endpoint with a missing/expired/
        // invalid token — the session is genuinely gone. Clear it and
        // send the user back to login.
        console.warn("401 from protected endpoint, logging out:", url);
        localStorage.removeItem("authToken");
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (window.location.pathname !== "/") {
          window.location.href = "/";
        }
      } else {
        // Wrong password / wrong TOTP code / expired reset link, etc.
        // Let the component show its own error message.
        console.warn("401 from public auth endpoint:", url);
      }
    }

    return Promise.reject(error);
  }
);

export default api;