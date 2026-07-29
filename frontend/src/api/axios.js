import axios from "axios";

// Aptitude and Technical live on the Spring Boot service (see
// backend/spring-boot-services). Auth, Roles, and Behavioral live on a
// completely different service - the .NET AayamApi - use ./dotnetAxios.js
// for those instead. (This one used to be imported by all five API modules,
// which meant Auth/Roles/Behavioral were silently calling the wrong backend
// entirely - Spring Boot has no such routes, so those calls always failed.)
const instance = axios.create({
    baseURL: "http://localhost:8080/api", // Maps directly to Spring Boot
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach Bearer JWT Token automatically if stored
// (AuthContext.jsx stores it under "aayam_token", not "token" - this was
// reading the wrong key, so the token was silently never sent on any
// request even after a successful login.)
instance.interceptors.request.use((config) => {
    const token = localStorage.getItem("aayam_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default instance;