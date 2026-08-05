import { LogOut, ShieldCheck, Brain, Code, Terminal, FileText, ArrowRight, Sparkles } from "lucide-react";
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
            navigate("/login", { replace: true });
        }
    };

    const tracks = [
        {
            id: "resume-analysis",
            title: "AI Resume Analysis",
            desc: "Upload candidate resume for instant ATS scoring, recruiter feedback, missing keywords, and placement readiness evaluation.",
            icon: Sparkles,
            color: "from-pink-500 via-purple-600 to-indigo-600",
            shadow: "shadow-purple-500/10",
            adminLink: "/resume-analysis",
            studentLink: "/resume-analysis"
        },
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
            studentLink: "/technical-aptitude-hub"
        },
        {
            id: "coding",
            title: "Coding Sandbox",
            desc: "Execute algorithmic execution sequences, runtime verification, and compiler tests.",
            icon: Code,
            color: "from-emerald-500 to-teal-600",
            shadow: "shadow-emerald-500/10",
            adminLink: "#",
            studentLink: "#"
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
        }
    ];

    return (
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
            </div>
        </div>
    );
}