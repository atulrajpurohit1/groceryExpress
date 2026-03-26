import axios from "axios";

// Automatically use the production URL from Vercel environment variables if available
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 second timeout for image uploads
});

// Add a request interceptor to include the JWT token in headers
// Add a request interceptor to include the JWT token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to map _id to id globally
api.interceptors.response.use(
  (response) => {
    const mapId = (obj) => {
      if (!obj || typeof obj !== "object") return obj;
      if (Array.isArray(obj)) return obj.map(mapId);
      
      const newObj = { ...obj };
      if (newObj._id && !newObj.id) {
        newObj.id = newObj._id;
      }
      
      Object.keys(newObj).forEach(key => {
        newObj[key] = mapId(newObj[key]);
      });
      
      return newObj;
    };

    response.data = mapId(response.data);
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth services
export const login = (credentials) => api.post("/auth/login", credentials);
export const register = (userData) => api.post("/auth/register", userData);

// Product services
export const fetchProducts = (params) => api.get("/products", { params });
export const fetchProductById = (id) => api.get(`/products/${id}`);
export const addProduct = (formData) => api.post("/products", formData, {
  headers: { "Content-Type": "multipart/form-data" },
});
export const updateProduct = (id, formData) => api.put(`/products/${id}`, formData, {
  headers: { "Content-Type": "multipart/form-data" },
});
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Cart services
export const fetchCart = (userId) => api.get(`/cart/${userId}`);
export const addToCart = (cartData) => api.post("/cart", cartData);
export const updateCartItem = (id, quantity) => api.put(`/cart/${id}`, { quantity });
export const deleteCartItem = (id) => api.delete(`/cart/${id}`);

// Order services
export const fetchUserOrders = (userId) => api.get(`/orders/user/${userId}`);
export const fetchAllOrders = () => api.get("/orders");
export const placeOrder = (orderData) => api.post("/orders", orderData);
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });

export default api;
