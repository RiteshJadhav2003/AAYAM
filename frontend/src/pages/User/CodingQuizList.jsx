import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { useAuth } from "../../context/AuthContext";
import { Code, Clock, HelpCircle, ArrowRight, History, ArrowLeft, Loader2, Sparkles, Trophy } from "lucide-react";

export default function CodingQuizList() {
    const [contests, setContests] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchContests();
    }, []);

    const fetchContests = async () => {
        try {
            setLoading(true);
            const res = await codingApi.getAllContests();
            const activeOnly = (res.data || []).filter(c => c.isActive);
            setContests(activeOnly);
        } catch (err) {
            console.error("Failed to load coding contests:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleStartContest = (contestId) => {
        navigate(`/coding/quizzes/${contestId}/take`);
    };

    return (
        <div className="min-h-screen bg-[#07050A] text-white p-8 max-w-6xl mx-auto font-sans">
            {/* Upper Nav */}
            <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                <div>
                    <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors mb-2">
                        <ArrowLeft size={13} /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                        <Code className="text-emerald-400" size={28} /> Live Coding Assessments
                    </h1>
                    <p className="text-xs text-white/40 mt-1">
                        Attempt real-time algorithmic coding challenges evaluated instantaneously by Gemini AI compiler engine.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        to="/admin/assignments/leaderboard?category=coding"
                        className="flex items-center gap-2 text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 px-4 py-2.5 rounded-xl transition-all"
                    >
                        <Trophy size={14} className="text-amber-400" /> Leaderboard
                    </Link>
                    <Link
                        to="/coding/history"
                        className="flex items-center gap-2 text-xs font-semibold bg-[#110E1B] hover:bg-white/10 text-white border border-white/10 px-4 py-2.5 rounded-xl transition-all"
                    >
                        <History size={14} className="text-emerald-400" /> Assessment History
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <Loader2 className="animate-spin text-emerald-400" size={32} />
                </div>
            ) : contests.length === 0 ? (
                <div className="border border-dashed border-white/10 rounded-2xl bg-[#090710]/40 py-24 px-6 text-center">
                    <Code className="mx-auto text-emerald-400/30 mb-3" size={40} />
                    <h3 className="text-lg font-bold text-white mb-1">No Active Coding Assessments</h3>
                    <p className="text-white/40 text-xs">There are no active coding rounds published right now. Please check back soon.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {contests.map((c) => (
                        <div
                            key={c.id}
                            className="group relative bg-[#0D0B14] border border-white/5 hover:border-emerald-500/30 rounded-2xl p-6 transition-all duration-300 shadow-xl flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-4 mb-4">
                                    <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
                                        <Code size={22} />
                                    </div>
                                    <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                                        <Sparkles size={11} /> Gemini AI Evaluated
                                    </span>
                                </div>

                                <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                                    {c.title}
                                </h3>
                                <p className="text-white/40 text-xs mt-2 leading-relaxed min-h-[40px]">
                                    {c.description}
                                </p>

                                <div className="flex items-center gap-4 mt-6 pt-4 border-t border-white/5 text-xs text-white/50">
                                    <span className="flex items-center gap-1.5">
                                        <Clock size={14} className="text-emerald-400" /> {c.durationInMinutes} mins
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <HelpCircle size={14} className="text-emerald-400" /> Up to {c.totalQuestionsAllowed || 5} Questions
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2">
                                <Link
                                    to={`/admin/assignments/leaderboard?category=coding&quizId=${c.id}`}
                                    className="flex items-center gap-1.5 font-medium text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 hover:text-amber-200 px-3.5 py-3 rounded-xl transition-all"
                                >
                                    <Trophy size={13} className="text-amber-400" /> Leaderboard
                                </Link>
                                <button
                                    onClick={() => handleStartContest(c.id)}
                                    className="flex-1 flex items-center justify-center gap-2 font-semibold text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-3 rounded-xl transition-all text-white shadow-lg shadow-emerald-900/30"
                                >
                                    Start Assessment <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
