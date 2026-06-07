import axios from "axios";

const api = axios.create({
  baseURL: "https://daraz-click.vercel.app/api",
});

api.interceptors.request.use((config) => {
  // ✅ Admin routes pe adminToken, baaki pe userToken
  const isAdminRoute = config.url?.includes('/admin/');
  const adminToken = localStorage.getItem("adminToken");
  const userToken  = localStorage.getItem("token");

  const token = isAdminRoute ? adminToken : userToken;
  
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;
