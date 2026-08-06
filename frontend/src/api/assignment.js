import api from "./axios";

// Admin Endpoints
export const getAdminAssignments = (params) => api.get("/admin/assignments", { params });
export const createAssignment = (data) => api.post("/admin/assignments", data);
export const updateAssignment = (id, data) => api.put(`/admin/assignments/${id}`, data);
export const deleteAssignment = (id) => api.delete(`/admin/assignments/${id}`);
export const getAdminSubmissions = (params) => api.get("/admin/assignments/submissions", { params });
export const getAdminSubmissionById = (id) => api.get(`/admin/assignments/submissions/${id}`);
export const triggerAiEvaluation = (submissionId) => api.post(`/admin/assignments/submissions/${submissionId}/ai-evaluate`);
export const evaluateOrOverrideSubmission = (submissionId, data) => api.post(`/admin/assignments/submissions/${submissionId}/evaluate`, data);
export const getAdminReports = () => api.get("/admin/assignments/reports");
export const getLeaderboard = () => api.get("/admin/assignments/leaderboard");

// Student Endpoints
export const getStudentAssignments = (params) => api.get("/student/assignments", { params });
export const getStudentAssignmentById = (id) => api.get(`/student/assignments/${id}`);
export const uploadStudentAssignmentFile = (id, formData) =>
    api.post(`/student/assignments/${id}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
export const finalizeStudentSubmission = (id) => api.post(`/student/assignments/${id}/submit`);
export const getStudentSubmission = (id) => api.get(`/student/assignments/${id}/submission`);
export const getStudentHistory = () => api.get("/student/assignments/history");
export const getStudentLeaderboard = () => api.get("/student/assignments/leaderboard");
export const getStudentNotifications = () => api.get("/student/assignments/notifications");
export const markNotificationAsRead = (id) => api.put(`/student/assignments/notifications/${id}/read`);
export const markAllNotificationsAsRead = () => api.put("/student/assignments/notifications/read-all");

// Download endpoint URL helper
export const getDownloadFileUrl = (storedFileName) => `http://localhost:8080/api/assignments/files/${storedFileName}`;
