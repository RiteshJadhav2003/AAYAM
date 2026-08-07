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
            navigate("/login", { replace: true });
        }
    };

    // Scalable, extensible track categories configuration
    const categories = [
        {
            categoryName: "",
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
            categoryName: "",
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
                    adminLink: "/admin/coding-quizzes",
                    studentLink: "/coding/quizzes",
                    badge: "Compiler"
                }
            ]
        }
    ];

    return (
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

                        <Link
                            to="/admin/assignments/leaderboard"
                            className="flex items-center gap-2 text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 px-4 py-2.5 rounded-xl transition-all font-semibold"
                        >
                            <Trophy size={14} className="text-amber-400" /> Leaderboard
                        </Link>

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
                <div className="bg-gradient-to-r from-violet-900/30 via-purple-900/20 to-indigo-900/30 border border-violet-500/20 rounded-3xl p-6 md:p-8 mb-10 shadow-2xl relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-3">
                                <Sparkles size={12} /> Live Placement Readiness Platform
                            </div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">
                                Integrated Candidate Evaluation Engine
                            </h2>
                            <p className="text-white/60 text-sm mt-2 leading-relaxed">
                                Access AI resume analysis, behavioral psychometric quizzes, technical aptitude tracks, and project milestone assignment evaluations.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 flex items-center gap-3">
                                <Activity className="text-emerald-400" size={20} />
                                <div>
                                    <div className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">Engine Status</div>
                                    <div className="text-xs font-bold text-emerald-400">All Modules Active</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Categories and Cards List */}
                <div className="space-y-12">
                    {categories.map((cat, catIdx) => (
                        <div key={catIdx}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-4 w-1 bg-violet-500 rounded-full" />
                                <h3 className="text-lg font-bold tracking-tight text-white/90">
                                    {cat.categoryName}
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {cat.tracks.map((track) => {
                                    const Icon = track.icon;
                                    return (
                                        <div
                                            key={track.id}
                                            className={`group relative bg-white/[0.02] border border-white/5 hover:border-violet-500/30 rounded-2xl p-6 transition-all duration-300 shadow-xl flex flex-col justify-between ${track.shadow}`}
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-4 mb-4">
                                                    <div className={`p-3.5 rounded-xl bg-gradient-to-br ${track.color} text-white shadow-lg`}>
                                                        <Icon size={22} />
                                                    </div>
                                                    {track.badge && (
                                                        <span className="text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-violet-300">
                                                            {track.badge}
                                                        </span>
                                                    )}
                                                </div>

                                                <h4 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                                                    {track.title}
                                                </h4>
                                                <p className="text-white/50 text-xs mt-2 leading-relaxed min-h-[48px]">
                                                    {track.desc}
                                                </p>
                                            </div>

                                            <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between gap-3">
                                                {isAdmin ? (
                                                    <Link
                                                        to={track.adminLink}
                                                        className="w-full text-center flex items-center justify-center gap-1.5 text-xs font-semibold bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 py-2.5 rounded-xl transition-all"
                                                    >
                                                        Admin Control <ArrowRight size={13} />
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
            </div>
        </div>
    );
}