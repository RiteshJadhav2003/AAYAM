import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext"; // Exposing useAuth for our inline public gate check
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Dashboard from "./pages/Dashboard";
import RoleManagement from "./pages/admin/RoleManagement";
import BehavioralQuizGrid from "./pages/admin/BehavioralQuizGrid";
import BehavioralQuestionsManager from "./pages/admin/BehavioralQuestionManager";
import TechnicalAptitude from "./pages/User/TechnicalAptitude";
import AptitudeQuizList from "./pages/User/AptitudeQuizList";
import AptitudeQuizTake from "./pages/User/AptitudeQuizTake";
import AptitudeQuizGrid from "./pages/admin/AptitudeQuizGrid";
import AptitudeQuestionManager from "./pages/admin/AptitudeQuestionManager";
import TechnicalAptitudeAdmin from "./pages/admin/TechnicalAptitudeAdmin";

// Admin Tracking Views Imports
import AdminUserTracker from "./pages/admin/AdminUserTracker";
import AdminUserHistoryPortal from "./pages/admin/AdminUserHistoryPortal";


// User POV Imports 
import BehavioralQuizList from "./pages/user/BehavioralQuizList";
import BehavioralStudentHub from "./pages/user/BehavioralStudentHub";
import QuizTake from "./pages/user/QuizTake";
// 🚀 Dedicated Behavioral Intelligence Report View Import
import BehavioralReportView from "./pages/user/BehavioralReportView";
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

    // If session is already validated, instantly block page tracking and force dashboard bounce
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
                    {/* Public Auth Gateways Wrapped with Protection Filters */}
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

                    {/* Protected Main Candidate Hub Contexts */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* 1. This page handles listing open, active quizzes for students to click and attempt */}
                    <Route
                        path="/behavioral/quizzes"
                        element={
                            <ProtectedRoute>
                                <BehavioralQuizList />
                            </ProtectedRoute>
                        }
                    />

                    {/* 2. The secure active execution testing panel layout environment */}
                    <Route
                        path="/behavioral/quizzes/:quizId/take"
                        element={
                            <ProtectedRoute>
                                <QuizTake />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/technical-aptitude"
                        element={
                            <ProtectedRoute>
                                <TechnicalAptitude />
                            </ProtectedRoute>
                        }
                    />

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

                    {/* 3. Give your history student hub its own dedicated dashboard tracking path */}
                    <Route
                        path="/behavioral/history"
                        element={
                            <ProtectedRoute>
                                <BehavioralStudentHub />
                            </ProtectedRoute>
                        }
                    />


                    {/* 🎯 4. Dedicated post-submission psychological critique analysis report layout */}
                    <Route
                        path="/behavioral/report/:responseId"
                        element={
                            <ProtectedRoute>
                                <BehavioralReportView />
                            </ProtectedRoute>
                        }
                    />

                    {/* Secure Admin Operations (Role Verified Contexts) */}
                    <Route
                        path="/admin/roles"
                        element={
                            <AdminRoute>
                                <RoleManagement />
                            </AdminRoute>
                        }
                    />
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
                        path="/admin/technical-aptitude"
                        element={
                            <AdminRoute>
                                <TechnicalAptitudeAdmin />
                            </AdminRoute>
                        }
                    />

                    {/* 🚀 Administrative Metrics & Candidate Performance Tracking Portals */}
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

                    {/* Global Wildcard Fallback */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}