import axios from "./axios";

export const aptitudeApi = {
    // Quiz Endpoints (Maps to AptitudeQuizController -> /api/quizzes/aptitude)
    getAllQuizzes: () => 
        axios.get("/quizzes/aptitude"),

    getQuizById: (id) => 
        axios.get(`/quizzes/aptitude/${id}`),

    submitQuizAnswers: (responseId, payload) => 
        axios.post(`/student/aptitude-quizzes/submit/${responseId}`, payload),

    // Question Admin Endpoints (Maps to AptitudeQuestionController -> /api/admin/aptitude-questions)
    getQuestionsByQuizId: (quizId) =>
        axios.get(`/admin/aptitude-questions/quiz/${quizId}`),

    addQuestion: (questionData) =>
        axios.post("/admin/aptitude-questions", questionData),

    deleteQuestion: (id) =>
        axios.delete(`/admin/aptitude-questions/${id}`),

    // Admin & Student Placeholders
    createQuiz: (quizData) => axios.post("/admin/aptitude-quizzes", quizData),
    updateQuiz: (id, quizData) => axios.put(`/admin/aptitude-quizzes/${id}`, quizData),
    deleteQuiz: (id) => axios.delete(`/admin/aptitude-quizzes/${id}`),
    updateQuestion: (id, questionData) => axios.put(`/admin/aptitude-questions/${id}`, questionData),
    startOrResumeQuiz: (quizId, userId) => axios.post(`/student/aptitude-quizzes/${quizId}/start?userId=${userId}`),
    getStudentHistory: (userId) => axios.get(`/student/aptitude-quizzes/history?userId=${userId}`),
    getReportDetails: (responseId) => axios.get(`/student/aptitude-quizzes/report/${responseId}`),
    getGlobalUsers: () => axios.get("/admin/aptitude-quizzes/global-users"),
    getGlobalHistory: () => axios.get("/admin/aptitude-quizzes/global-history"),
    getLeaderboard: (quizId) => axios.get(quizId ? `/quizzes/aptitude/${quizId}/leaderboard` : "/quizzes/aptitude/leaderboard")
};