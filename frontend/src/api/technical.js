import axios from "./axios";

export const technicalApi = {
    // --- Technical Quiz Controller Endpoints (@RequestMapping("/api/quizzes/technical")) ---
    
    // Fetch all technical quizzes
    getAllQuizzes: () => 
        axios.get("/quizzes/technical"),

    // Fetch quiz by ID
    getQuizById: (id) => 
        axios.get(`/quizzes/technical/${id}`),

    // Create a new quiz
    createQuiz: (quizData) => 
        axios.post("/quizzes/technical", quizData),

    // Update quiz (Sends PUT request to /quizzes/technical with ID in payload body)
    updateQuiz: (id, quizData) => 
        axios.put("/quizzes/technical", quizData),

    // Delete quiz
    deleteQuiz: (id) => 
        axios.delete(`/quizzes/technical/${id}`),

    // --- Technical Question Controller Endpoints (@RequestMapping("/api/admin/technical-questions")) ---
    // NOTE: previously pointed at /admin/questions, which is aptitude-only and
    // expects a completely different payload shape - moved to its own path.

    getQuestionsByQuizId: (quizId) =>
        axios.get(`/admin/technical-questions/quiz/${quizId}`),

    addQuestion: (questionData) =>
        axios.post("/admin/technical-questions", questionData),

    updateQuestion: (id, questionData) =>
        axios.put(`/admin/technical-questions/${id}`, questionData),

    deleteQuestion: (id) =>
        axios.delete(`/admin/technical-questions/${id}`),

    // --- Student / Monitoring Placeholders ---
    startOrResumeQuiz: (quizId, userId) =>
        axios.post(`/student/technical-quizzes/${quizId}/start?userId=${userId}`),

    getStudentHistory: (userId) =>
        axios.get(`/student/technical-quizzes/history?userId=${userId}`),

    getReportDetails: (responseId) =>
        axios.get(`/student/technical-quizzes/report/${responseId}`),

    submitQuizAnswers: (responseId, payload) =>
        axios.post(`/student/technical-quizzes/submit/${responseId}`, payload),

    getGlobalUsers: () =>
        axios.get("/admin/technical-quizzes/global-users"),

    getGlobalHistory: () =>
        axios.get("/admin/technical-quizzes/global-history"),

    getLeaderboard: (quizId) =>
        axios.get(quizId ? `/quizzes/technical/${quizId}/leaderboard` : "/quizzes/technical/leaderboard")
};