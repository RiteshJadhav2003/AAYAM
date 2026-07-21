import axios from "./axios";

export const aptitudeApi = {
    // Quiz Endpoints
    getAllQuizzes: () => axios.get("/admin/aptitude-quizzes"),
    getQuizById: (id) => axios.get(`/admin/aptitude-quizzes/${id}`),
    createQuiz: (quizData) => axios.post("/admin/aptitude-quizzes", quizData),
    updateQuiz: (id, quizData) => axios.put(`/admin/aptitude-quizzes/${id}`, quizData),
    deleteQuiz: (id) => axios.delete(`/admin/aptitude-quizzes/${id}`),

    // Question Endpoints
    addQuestion: (questionData) =>
        axios.post("/admin/aptitude-quizzes/question", questionData),

    updateQuestion: (id, questionData) =>
        axios.put(`/admin/aptitude-quizzes/question/${id}`, questionData),

    deleteQuestion: (id) =>
        axios.delete(`/admin/aptitude-quizzes/question/${id}`),

    // Student Quiz APIs
    startOrResumeQuiz: (quizId, userId) =>
        axios.post(`/student/aptitude-quizzes/${quizId}/start?userId=${userId}`),

    getStudentHistory: (userId) =>
        axios.get(`/student/aptitude-quizzes/history?userId=${userId}`),

    getReportDetails: (responseId) =>
        axios.get(`/student/aptitude-quizzes/report/${responseId}`),

    submitQuizAnswers: (responseId, payload) =>
        axios.post(`/student/aptitude-quizzes/submit/${responseId}`, payload),

    // Admin APIs
    getGlobalUsers: () =>
        axios.get("/admin/aptitude-quizzes/global-users"),

    getGlobalHistory: () =>
        axios.get("/admin/aptitude-quizzes/global-history")
};