<<<<<<< HEAD
import { LogOut, ShieldCheck, Brain, Code, Terminal, FileText, ArrowRight, Sparkles, Activity, Layers, Trophy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/NotificationBell";

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.role === "Admin";

    const handleLogoutWithStackClear = async () => {
        try {
            await logout();
            localStorage.clear();
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Session logout stack fault:", err);
=======
import { LogOut, ShieldCheck, Brain, Code, Terminal, FileText, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom"; // 🚀 Added useNavigate for history replacement control
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate(); // 🚀 Initializing router history control instance
    const isAdmin = user?.role === "Admin";

    // Clean structural application session teardown sequence
    const handleLogoutWithStackClear = async () => {
        try {
            // 1. Invoke the structural context authentication teardown action
            await logout();

            // 2. Clear out local cache allocations to prevent profile leakage or data sync locks
            localStorage.clear();

            // 3. 🔐 CRITICAL: Drop user back to login while wiping the Dashboard from the browser stack history
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Session logout stack fault:", err);
            // Fallback safety route drop if context handler yields error variables
>>>>>>> master
            navigate("/login", { replace: true });
        }
    };

<<<<<<< HEAD
    // Scalable, extensible track categories configuration
    const categories = [
        {
            categoryName: "AI & Assessment Modules",
            tracks: [
                {
                    id: "resume-analysis",
                    title: "AI Resume Analysis",
                    desc: "Upload candidate resume for instant ATS scoring, recruiter feedback, missing keywords, and placement readiness evaluation.",
                    icon: Sparkles,
                    color: "from-pink-500 via-purple-600 to-indigo-600",
                    shadow: "shadow-purple-500/10",
                    adminLink: "/resume-analysis",
                    studentLink: "/resume-analysis",
                    badge: "AI Powered"
                },
                {
                    id: "behavioral",
                    title: "Behavioral Analysis",
                    desc: "Evaluate core competencies, situational judgement, and leadership values.",
                    icon: Brain,
                    color: "from-violet-500 to-indigo-600",
                    shadow: "shadow-violet-500/10",
                    adminLink: "/admin/behavioral-quizzes",
                    studentLink: "/behavioral/quizzes",
                    badge: "Psychometric"
                },
                {
                    id: "technical",
                    title: "Technical Aptitude",
                    desc: "Attempt Technical and Aptitude quizzes to evaluate your programming knowledge and analytical skills.",
                    icon: Terminal,
                    color: "from-blue-500 to-cyan-600",
                    shadow: "shadow-blue-500/10",
                    adminLink: "/admin/technical-aptitude",
                    studentLink: "/technical-aptitude-hub",
                    badge: "Core Skills"
                }
            ]
        },
        {
            categoryName: "Project Milestones & Development",
            tracks: [
                {
                    id: "assignments",
                    title: "Assignment Hub & Milestones",
                    desc: "Create, submit, evaluate, and track project assignments with Gemini AI evaluation and live countdown timers.",
                    icon: FileText,
                    color: "from-amber-500 to-orange-600",
                    shadow: "shadow-amber-500/10",
                    adminLink: "/admin/assignments",
                    studentLink: "/student/assignments",
                    badge: "Live Engine"
                },
                {
                    id: "coding",
                    title: "Coding Sandbox & Execution",
                    desc: "Execute algorithmic execution sequences, runtime verification, and compiler tests.",
                    icon: Code,
                    color: "from-emerald-500 to-teal-600",
                    shadow: "shadow-emerald-500/10",
                    adminLink: "#",
                    studentLink: "#",
                    badge: "Compiler"
                }
            ]
=======
    const tracks = [
        {
            id: "behavioral",
            title: "Behavioral Analysis",
            desc: "Evaluate core competencies, situational judgement, and leadership values.",
            icon: Brain,
            color: "from-violet-500 to-indigo-600",
            shadow: "shadow-violet-500/10",
            adminLink: "/admin/behavioral-quizzes",
            studentLink: "/behavioral/quizzes"
        },
        {
            id: "technical",
            title: "Technical Aptitude",
            desc: "Attempt Technical and Aptitude quizzes to evaluate your programming knowledge and analytical skills.",
            icon: Terminal,
            color: "from-blue-500 to-cyan-600",
            shadow: "shadow-blue-500/10",

            // Admin page
            adminLink: "/admin/technical-aptitude",

            // Student page
            studentLink: "/technical-aptitude"
        },
        {
            id: "coding",
            title: "Coding Sandbox",
            desc: "Execute algorithmic execution sequences, runtime verification, and compiler tests.",
            icon: Code,
            color: "from-emerald-500 to-teal-600",
            shadow: "shadow-emerald-500/10",
            adminLink: "/admin/coding-quizzes",
            studentLink: "/coding/quizzes"
        },
        {
            id: "assignments",
            title: "Project Milestones",
            desc: "Track build completions, system designs, and repository submissions.",
            icon: FileText,
            color: "from-amber-500 to-orange-600",
            shadow: "shadow-amber-500/10",
            adminLink: "#",
            studentLink: "#"
>>>>>>> master
        }
    ];

    return (
<<<<<<< HEAD
        <div className="min-h-screen bg-[#09070F] text-white px-6 py-10 max-w-7xl mx-auto flex flex-col justify-between">
            <div>
                {/* Upper Navigation Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                    <div>
                        <h1 className="font-display text-3xl font-bold tracking-tight">
                            System Hub Dashboard
                        </h1>
                        <p className="text-white/40 text-sm mt-1">
                            Welcome back, <span className="text-white font-medium">{user?.name || "Candidate"}</span> • Signed in as{" "}
                            <span className="text-violet-400 font-semibold">{user?.role || "Student"}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <NotificationBell />

                        {isAdmin && (
                            <Link
                                to="/admin/roles"
                                className="flex items-center gap-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all font-semibold"
                            >
                                <ShieldCheck size={14} className="text-violet-400" /> Global Roles
                            </Link>
                        )}
                        <button
                            onClick={handleLogoutWithStackClear}
                            className="flex items-center gap-2 text-xs text-white/50 hover:text-white border border-white/10 hover:border-white/25 px-4 py-2.5 rounded-xl transition-all font-medium"
                        >
                            <LogOut size={14} /> Sign out
                        </button>
                    </div>
                </div>

                {/* Candidate Readiness & Evaluation Summary Banner */}
                <div className="bg-gradient-to-r from-violet-900/30 via-indigo-900/20 to-purple-900/30 border border-violet-500/30 rounded-2xl p-5 mb-10 flex flex-wrap items-center justify-between gap-6 shadow-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-900/40">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <div className="text-xs uppercase font-bold tracking-wider text-violet-300">
                                {isAdmin ? "Admin Evaluation & Control Hub" : "Placement Readiness Score"}
                            </div>
                            <div className="text-base font-bold text-white mt-0.5 flex items-center gap-2">
                                {isAdmin ? "Manage Assessments, Reviews & Leaderboard" : "88% Candidate Placement Ready"}
                                {!isAdmin && (
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-semibold">
                                        High Potential
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                        {isAdmin ? (
                            <>
                                <Link
                                    to="/admin/assignments/submissions?status=PENDING_EVALUATION"
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold transition-all"
                                >
                                    <FileText size={14} /> Pending Submissions
                                </Link>
                                <Link
                                    to="/admin/assignments/reports"
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 border border-white/10 font-semibold transition-all"
                                >
                                    <Activity size={14} className="text-violet-400" /> System Reports
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/student/assignments/history"
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 border border-white/10 font-semibold transition-all"
                                >
                                    <FileText size={14} className="text-violet-400" /> Submission History
                                </Link>
                                <Link
                                    to="/admin/assignments/leaderboard"
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold transition-all"
                                >
                                    <Trophy size={14} /> View Leaderboard
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Scalable Category Grid Sections */}
                <div className="space-y-10">
                    {categories.map((cat, idx) => (
                        <div key={idx} className="space-y-4">
                            <h2 className="text-sm uppercase tracking-wider font-bold text-white/50 border-b border-white/5 pb-2">
                                {cat.categoryName}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {cat.tracks.map((track) => {
                                    const Icon = track.icon;
                                    return (
                                        <div
                                            key={track.id}
                                            className={`group relative bg-white/[0.02] border border-white/5 hover:border-white/15 rounded-2xl p-6 transition-all duration-300 shadow-xl flex flex-col justify-between ${track.shadow}`}
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className={`p-3.5 rounded-xl bg-gradient-to-br ${track.color} text-white shadow-lg`}>
                                                        <Icon size={22} />
                                                    </div>
                                                    <span className="text-[10px] tracking-wider uppercase font-bold bg-white/5 text-white/70 border border-white/10 px-2.5 py-1 rounded-md">
                                                        {track.badge}
                                                    </span>
                                                </div>

                                                <h3 className="font-display text-lg font-bold mt-5 group-hover:text-violet-400 transition-colors">
                                                    {track.title}
                                                </h3>
                                                <p className="text-white/40 text-xs mt-2 leading-relaxed min-h-[40px]">
                                                    {track.desc}
                                                </p>
                                            </div>

                                            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-end">
                                                {isAdmin ? (
                                                    <Link
                                                        to={track.adminLink}
                                                        className="w-full text-center flex items-center justify-center gap-1.5 text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 py-2.5 rounded-xl transition-all text-white shadow-md shadow-violet-900/20"
                                                    >
                                                        Manage Engine <ArrowRight size={13} />
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        to={track.studentLink}
                                                        className="w-full text-center flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 py-2.5 rounded-xl transition-all text-white/90"
                                                    >
                                                        Launch Module <ArrowRight size={13} />
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
=======
        <div className="min-h-screen bg-ink text-white px-6 py-12 flex flex-col max-w-6xl mx-auto justify-center">
            {/* Upper Navigation Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8 mb-12">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight">
                        System Hub Dashboard
                    </h1>
                    <p className="text-white/40 text-sm mt-1">
                        Welcome back, <span className="text-white font-medium">{user?.name || "Candidate"}</span> • Signed in as{" "}
                        <span className="text-violet-400 font-semibold">{user?.role || "Student"}</span>
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {isAdmin && (
                        <Link
                            to="/admin/roles"
                            className="flex items-center gap-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all"
                        >
                            <ShieldCheck size={14} /> Global Roles
                        </Link>
                    )}
                    <button
                        onClick={handleLogoutWithStackClear} // 🚀 Wired up the enhanced teardown control action handler
                        className="flex items-center gap-2 text-xs text-white/50 hover:text-white border border-white/10 hover:border-white/25 px-4 py-2.5 rounded-xl transition-all"
                    >
                        <LogOut size={14} /> Sign out
                    </button>
                </div>
            </div>

            {/* Grid Track Configurations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tracks.map((track) => {
                    const Icon = track.icon;
                    return (
                        <div
                            key={track.id}
                            className={`group relative bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-2xl p-6 transition-all duration-300 shadow-xl ${track.shadow}`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className={`p-3.5 rounded-xl bg-gradient-to-br ${track.color} text-white shadow-lg`}>
                                    <Icon size={22} />
                                </div>
                                {isAdmin && (
                                    <span className="text-[10px] tracking-wider uppercase font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2.5 py-1 rounded-md">
                                        Admin Managed
                                    </span>
                                )}
                            </div>

                            <h3 className="font-display text-xl font-bold mt-5 group-hover:text-violet-400 transition-colors">
                                {track.title}
                            </h3>
                            <p className="text-white/40 text-sm mt-2 leading-relaxed min-h-[48px]">
                                {track.desc}
                            </p>

                            <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-end gap-3">
                                {isAdmin ? (
                                    <Link
                                        to={track.adminLink}
                                        className="w-full text-center flex items-center justify-center gap-1.5 text-xs font-semibold bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 py-3 rounded-xl transition-all text-white shadow-md shadow-violet-900/20"
                                    >
                                        Manage Track Engine <ArrowRight size={13} />
                                    </Link>
                                ) : (
                                    <Link
                                        to={track.studentLink}
                                        className="w-full text-center flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl transition-all"
                                    >
                                        Start Assessment <ArrowRight size={13} />
                                    </Link>
                                )}
                            </div>
                        </div>
                    );
                })}
>>>>>>> master
            </div>
        </div>
    );
}