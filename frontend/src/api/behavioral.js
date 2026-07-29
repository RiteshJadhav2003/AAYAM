import axios from "./dotnetAxios";

export const behavioralApi = {
    // Quiz Endpoints (Changed to plural "behavioral-quizzes" to match your C# Route attribute)
    getAllQuizzes: () => axios.get("/admin/behavioral-quizzes"),
    getQuizById: (id) => axios.get(`/admin/behavioral-quizzes/${id}`),
    createQuiz: (quizData) => axios.post("/admin/behavioral-quizzes", quizData),
    updateQuiz: (id, quizData) => axios.put(`/admin/behavioral-quizzes/${id}`, quizData),
    deleteQuiz: (id) => axios.delete(`/admin/behavioral-quizzes/${id}`),

    // Linked Question Endpoints
    addQuestion: (questionData) => axios.post("/admin/behavioral-quizzes/question", questionData),
    updateQuestion: (id, questionData) => axios.put(`/admin/behavioral-quizzes/question/${id}`, questionData),
    deleteQuestion: (id) => axios.delete(`/admin/behavioral-quizzes/question/${id}`), // <-- ADDED MISSING COMMA HERE

    // Test and report functionality endpoints
    startOrResumeQuiz: (quizId, userId) => axios.post(`/student/behavioral-quizzes/${quizId}/start?userId=${userId}`),
    //  CORRECT: Clean endpoint mapping matching backend expectations
    getStudentHistory: (userId) => axios.get(`/student/behavioral-quizzes/history?userId=${userId}`),
    getReportDetails: (responseId) => axios.get(`/student/behavioral-quizzes/report/${responseId}`),
    submitQuizAnswers: (responseId, payload) => axios.post(`/student/behavioral-quizzes/submit/${responseId}`, payload),

    // Administrative Global Tracking Endpoints
    getGlobalUsers: () => axios.get("/admin/behavioral-quizzes/global-users"),
    getGlobalHistory: () => axios.get("/admin/behavioral-quizzes/global-history")
};