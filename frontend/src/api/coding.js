import axios from "./axios";

export const codingApi = {
    // --- Coding Contest Controller Endpoints (@RequestMapping("/api/quizzes/coding")) ---
    
    // Fetch all coding contests
    getAllContests: () => 
        axios.get("/quizzes/coding"),

    // Fetch contest by ID
    getContestById: (id) => 
        axios.get(`/quizzes/coding/${id}`),

    // Create a new contest (Admin)
    createContest: (contestData) => 
        axios.post("/quizzes/coding", contestData),

    // Update contest (Sends PUT request to /quizzes/coding with ID in payload body)
    updateContest: (id, contestData) => 
        axios.put("/quizzes/coding", contestData),

    // Delete contest
    deleteContest: (id) => 
        axios.delete(`/quizzes/coding/${id}`),

    // --- Coding Questions Management (@RequestMapping("/api/admin/coding-questions")) ---

    getQuestionsByContestId: (contestId) =>
        axios.get(`/admin/coding-questions/contest/${contestId}`),

    addQuestion: (questionData) =>
        axios.post("/admin/coding-questions", questionData),

    updateQuestion: (id, questionData) =>
        axios.put(`/admin/coding-questions/${id}`, questionData),

    deleteQuestion: (id) =>
        axios.delete(`/admin/coding-questions/${id}`),

    // --- Candidate Session Flow ---
    startOrResumeQuiz: (contestId, userId) =>
        axios.post(`/student/coding-quizzes/${contestId}/start?userId=${userId}`),

    getStudentHistory: (userId) =>
        axios.get(`/student/coding-quizzes/history?userId=${userId}`),

    getReportDetails: (responseId) =>
        axios.get(`/student/coding-quizzes/report/${responseId}`),

    submitQuizAnswers: (responseId, payload) =>
        axios.post(`/student/coding-quizzes/submit/${responseId}`, payload),

    // --- Admin Tracking ---
    getGlobalUsers: () =>
        axios.get("/admin/coding-quizzes/global-users"),

    getGlobalHistory: () =>
        axios.get("/admin/coding-quizzes/global-history"),

    getLeaderboard: (contestId) =>
        axios.get(contestId ? `/quizzes/coding/${contestId}/leaderboard` : "/quizzes/coding/leaderboard")
};
