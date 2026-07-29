import axios from "axios";

// Auth, Roles, and Behavioral all live on the .NET AayamApi (see
// backend/.net-services) - a completely different service, on a different
// port, from Aptitude/Technical's Spring Boot service (see ./axios.js).
// Reads VITE_API_URL from .env so it doesn't need a rebuild to point
// somewhere else (Spring Boot's instance is intentionally left hardcoded
// since it's a fixed, single-purpose internal service - see ./axios.js).
const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5050/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach Bearer JWT Token automatically if stored
// (key must match what AuthContext.jsx's login() actually stores it under)
instance.interceptors.request.use((config) => {
    const token = localStorage.getItem("aayam_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default instance;
