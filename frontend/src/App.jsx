import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext"; 
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Dashboard
import Dashboard from "./pages/Dashboard";

// Admin Views
import RoleManagement from "./pages/admin/RoleManagement";
import BehavioralQuizGrid from "./pages/admin/BehavioralQuizGrid";
import BehavioralQuestionsManager from "./pages/admin/BehavioralQuestionManager";
import AptitudeQuizGrid from "./pages/admin/AptitudeQuizGrid";
import AptitudeQuestionManager from "./pages/admin/AptitudeQuestionManager";
import TechnicalAptitudeAdmin from "./pages/admin/TechnicalAptitudeAdmin";
import TechnicalQuizGrid from "./pages/admin/TechnicalQuizGrid";
import TechnicalQuestionsManager from "./pages/admin/TechnicalQuestionsManager";
import AdminUserTracker from "./pages/admin/AdminUserTracker";
import AdminUserHistoryPortal from "./pages/admin/AdminUserHistoryPortal";
import AptitudeUserTracker from "./pages/admin/AptitudeUserTracker";
import AptitudeUserHistoryPortal from "./pages/admin/AptitudeUserHistoryPortal";
import TechnicalUserTracker from "./pages/admin/TechnicalUserTracker";
import TechnicalUserHistoryPortal from "./pages/admin/TechnicalUserHistoryPortal";
import CodingQuizGrid from "./pages/admin/CodingQuizGrid";
import CodingQuestionManager from "./pages/admin/CodingQuestionManager";
import CodingUserTracker from "./pages/admin/CodingUserTracker";
import CodingUserHistoryPortal from "./pages/admin/CodingUserHistoryPortal";

// User Views (Check if your folder is named 'User' or 'user' in VS Code)
import TechnicalAptitude from "./pages/User/TechnicalAptitude";
import TechnicalAptitudeHub from "./pages/User/TechnicalAptitudeHub";
import TechnicalQuizTake from "./pages/User/TechnicalQuizTake";
import TechnicalStudentHub from "./pages/User/TechnicalStudentHub";
import TechnicalReportView from "./pages/User/TechnicalReportView";
import AptitudeQuizList from "./pages/User/AptitudeQuizList";
import AptitudeQuizTake from "./pages/User/AptitudeQuizTake";
import AptitudeStudentHub from "./pages/User/AptitudeStudentHub";
import AptitudeReportView from "./pages/User/AptitudeReportView";
import BehavioralQuizList from "./pages/User/BehavioralQuizList";
import BehavioralStudentHub from "./pages/User/BehavioralStudentHub";
import QuizTake from "./pages/User/QuizTake";
import BehavioralReportView from "./pages/User/BehavioralReportView";
import ResumeAnalysis from "./pages/User/ResumeAnalysis";

// Assignment Module Pages
import AdminAssignmentGrid from "./pages/admin/AdminAssignmentGrid";
import AdminAssignmentSubmissions from "./pages/admin/AdminAssignmentSubmissions";
import AdminAssignmentEvaluationPage from "./pages/admin/AdminAssignmentEvaluationPage";
import AdminAssignmentReports from "./pages/admin/AdminAssignmentReports";
import AssignmentLeaderboardPage from "./pages/admin/AssignmentLeaderboardPage";

import StudentAssignmentList from "./pages/User/StudentAssignmentList";
import StudentAssignmentTake from "./pages/User/StudentAssignmentTake";
import StudentAssignmentHistory from "./pages/User/StudentAssignmentHistory";
import CodingQuizList from "./pages/User/CodingQuizList";
import CodingQuizTake from "./pages/User/CodingQuizTake";
import CodingStudentHub from "./pages/User/CodingStudentHub";
import CodingReportView from "./pages/User/CodingReportView";

import { Loader2 } from "lucide-react";

// 🔐 Dedicated Public Gate Guard: Prevents active sessions from clicking "Back" into auth pages
function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center">
                <Loader2 className="animate-spin text-violet-500" size={32} />
            </div>
        );
    }

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public Auth Gateways */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route
                        path="/login"
                        element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        }
                    />
                    <Route
                        path="/register"
                        element={
                            <PublicRoute>
                                <Register />
                            </PublicRoute>
                        }
                    />
                    <Route
                        path="/forgot-password"
                        element={
                            <PublicRoute>
                                <ForgotPassword />
                            </PublicRoute>
                        }
                    />
                    <Route
                        path="/reset-password"
                        element={
                            <PublicRoute>
                                <ResetPassword />
                            </PublicRoute>
                        }
                    />

                    {/* Protected Candidate/User Routes */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/resume-analysis"
                        element={
                            <ProtectedRoute>
                                <ResumeAnalysis />
                            </ProtectedRoute>
                        }
                    />

                    {/* Behavioral Module (User) */}
                    <Route
                        path="/behavioral/quizzes"
                        element={
                            <ProtectedRoute>
                                <BehavioralQuizList />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/behavioral/quizzes/:quizId/take"
                        element={
                            <ProtectedRoute>
                                <QuizTake />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/behavioral/history"
                        element={
                            <ProtectedRoute>
                                <BehavioralStudentHub />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/behavioral/report/:responseId"
                        element={
                            <ProtectedRoute>
                                <BehavioralReportView />
                            </ProtectedRoute>
                        }
                    />

                    {/* Aptitude Module (User) */}
                    <Route
                        path="/aptitude/quizzes"
                        element={
                            <ProtectedRoute>
                                <AptitudeQuizList />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/aptitude/quizzes/:quizId/take"
                        element={
                            <ProtectedRoute>
                                <AptitudeQuizTake />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/aptitude/history"
                        element={
                            <ProtectedRoute>
                                <AptitudeStudentHub />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/aptitude/report/:responseId"
                        element={
                            <ProtectedRoute>
                                <AptitudeReportView />
                            </ProtectedRoute>
                        }
                    />

                    {/* Technical + Aptitude Hub (User) - the dashboard's "Technical Aptitude" card lands here first */}
                    <Route
                        path="/technical-aptitude-hub"
                        element={
                            <ProtectedRoute>
                                <TechnicalAptitudeHub />
                            </ProtectedRoute>
                        }
                    />
                    {/* Technical Module (User) */}
                    <Route
                        path="/technical-aptitude"
                        element={
                            <ProtectedRoute>
                                <TechnicalAptitude />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/technical-quizzes/:quizId/take"
                        element={
                            <ProtectedRoute>
                                <TechnicalQuizTake />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/technical-aptitude/history"
                        element={
                            <ProtectedRoute>
                                <TechnicalStudentHub />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/technical-aptitude/report/:responseId"
                        element={
                            <ProtectedRoute>
                                <TechnicalReportView />
                            </ProtectedRoute>
                        }
                    />

                    {/* Coding Module (User) */}
                    <Route
                        path="/coding/quizzes"
                        element={
                            <ProtectedRoute>
                                <CodingQuizList />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/coding/quizzes/:contestId/take"
                        element={
                            <ProtectedRoute>
                                <CodingQuizTake />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/coding/history"
                        element={
                            <ProtectedRoute>
                                <CodingStudentHub />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/coding/report/:responseId"
                        element={
                            <ProtectedRoute>
                                <CodingReportView />
                            </ProtectedRoute>
                        }
                    />
                    {/* Admin Routes */}
                    <Route
                        path="/admin/roles"
                        element={
                            <AdminRoute>
                                <RoleManagement />
                            </AdminRoute>
                        }
                    />

                    {/* Admin Behavioral Routes */}
                    <Route
                        path="/admin/behavioral-quizzes"
                        element={
                            <AdminRoute>
                                <BehavioralQuizGrid />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/behavioral-quizzes/:quizId/questions"
                        element={
                            <AdminRoute>
                                <BehavioralQuestionsManager />
                            </AdminRoute>
                        }
                    />

                    {/* Admin Aptitude Routes */}
                    <Route
                        path="/admin/aptitude-quizzes"
                        element={
                            <AdminRoute>
                                <AptitudeQuizGrid />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/aptitude-quizzes/:quizId/questions"
                        element={
                            <AdminRoute>
                                <AptitudeQuestionManager />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/aptitude/tracking"
                        element={
                            <AdminRoute>
                                <AptitudeUserTracker />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/aptitude/tracking/:userId"
                        element={
                            <AdminRoute>
                                <AptitudeUserHistoryPortal />
                            </AdminRoute>
                        }
                    />

                    {/* Admin Technical Routes */}
                    <Route
                        path="/admin/technical-aptitude"
                        element={
                            <AdminRoute>
                                <TechnicalAptitudeAdmin />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/technical-quizzes"
                        element={
                            <AdminRoute>
                                <TechnicalQuizGrid />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/technical-quizzes/:quizId/questions"
                        element={
                            <AdminRoute>
                                <TechnicalQuestionsManager />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/technical/tracking"
                        element={
                            <AdminRoute>
                                <TechnicalUserTracker />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/technical/tracking/:userId"
                        element={
                            <AdminRoute>
                                <TechnicalUserHistoryPortal />
                            </AdminRoute>
                        }
                    />

                    {/* Admin Coding Routes */}
                    <Route
                        path="/admin/coding-quizzes"
                        element={
                            <AdminRoute>
                                <CodingQuizGrid />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/coding-quizzes/:contestId/questions"
                        element={
                            <AdminRoute>
                                <CodingQuestionManager />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/coding/tracking"
                        element={
                            <AdminRoute>
                                <CodingUserTracker />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/coding/tracking/:userId"
                        element={
                            <AdminRoute>
                                <CodingUserHistoryPortal />
                            </AdminRoute>
                        }
                    />
                    {/* Admin Tracking & Analytics */}
                    <Route
                        path="/admin/behavioral/tracking"
                        element={
                            <AdminRoute>
                                <AdminUserTracker />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/behavioral/tracking/:userId"
                        element={
                            <AdminRoute>
                                <AdminUserHistoryPortal />
                            </AdminRoute>
                        }
                    />

                    {/* Assignment Module (User & Admin) */}
                    <Route
                        path="/student/assignments"
                        element={
                            <ProtectedRoute>
                                <StudentAssignmentList />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/student/assignments/:id"
                        element={
                            <ProtectedRoute>
                                <StudentAssignmentTake />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/student/assignments/history"
                        element={
                            <ProtectedRoute>
                                <StudentAssignmentHistory />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/assignments"
                        element={
                            <AdminRoute>
                                <AdminAssignmentGrid />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/assignments/submissions"
                        element={
                            <AdminRoute>
                                <AdminAssignmentSubmissions />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/assignments/evaluations/:submissionId"
                        element={
                            <AdminRoute>
                                <AdminAssignmentEvaluationPage />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/assignments/reports"
                        element={
                            <AdminRoute>
                                <AdminAssignmentReports />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/assignments/leaderboard"
                        element={
                            <ProtectedRoute>
                                <AssignmentLeaderboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/leaderboard"
                        element={
                            <ProtectedRoute>
                                <AssignmentLeaderboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/leaderboard/:category"
                        element={
                            <ProtectedRoute>
                                <AssignmentLeaderboardPage />
                            </ProtectedRoute>
                        }
                    />
                    {/* Global Wildcard Fallback */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}