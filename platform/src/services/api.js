import axios from "axios";

const api = axios.create({
  // baseURL: "https://daraz-click.vercel.app/api",
  baseURL: "http://localhost:5000/api",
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
      const isAdminRoute = error.config?.url?.includes('/admin/');
      
      if (isAdminRoute) {
        // Admin token expired — sirf adminToken hatao
        localStorage.removeItem("adminToken");
        window.location.href = "/admin/login";
      } else {
        // User token expired — sirf user token hatao
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.clear();
//       window.location.href = "/";
//     }
//     return Promise.reject(error);
//   }
// );


export default api;
