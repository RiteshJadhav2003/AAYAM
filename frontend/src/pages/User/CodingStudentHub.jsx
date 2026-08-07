import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, Loader2, Award, Calendar, ChevronRight, Code, History } from "lucide-react";

export default function CodingStudentHub() {
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user?.id) return;
        fetchHistory();
    }, [user]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const res = await codingApi.getStudentHistory(user.id);
            setHistory(res.data || []);
        } catch (err) {
            console.error("Failed to load student history:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#07050A] text-white flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-400" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#07050A] text-white p-8 max-w-4xl mx-auto space-y-6 font-sans">
            <Link to="/coding/quizzes" className="flex items-center gap-1.5 text-xs text-emerald-400 hover:underline">
                <ArrowLeft size={12} /> Return to Coding Assessments
            </Link>

            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                        <History className="text-emerald-400" size={24} /> Assessment Attempts History
                    </h1>
                    <p className="text-xs text-white/40 mt-1">
                        View past coding assessments, score details, and AI evaluations.
                    </p>
                </div>
            </div>

            {history.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <Code className="mx-auto text-emerald-400/40 mb-3" size={36} />
                    <p className="text-white/40 text-sm mb-4">You have not completed any coding assessments yet.</p>
                    <Link
                        to="/coding/quizzes"
                        className="inline-flex items-center gap-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl"
                    >
                        Start Your First Assessment
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {history.map(item => {
                        let parsedAnalysis = null;
                        try {
                            parsedAnalysis = item.analysis ? JSON.parse(item.analysis) : null;
                        } catch {
                            parsedAnalysis = null;
                        }

                        const totalScore = parsedAnalysis?.totalScore ?? 0;
                        const maxScore = parsedAnalysis?.maxScore ?? 0;

                        return (
                            <div
                                key={item.id}
                                onClick={() => navigate(`/coding/report/${item.id}`)}
                                className="p-5 border border-white/5 bg-[#0D0B14] hover:border-emerald-500/30 rounded-2xl flex items-center justify-between cursor-pointer group transition-all"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-md">
                                            {item.status}
                                        </span>
                                        <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                                            {item.quizTitle}
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-4 text-xs text-white/40">
                                        <span className="flex items-center gap-1">
                                            <Calendar size={12} />
                                            {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "In Progress"}
                                        </span>
                                        {parsedAnalysis && (
                                            <span className="flex items-center gap-1 text-emerald-300 font-medium">
                                                <Award size={12} /> Score: {totalScore} / {maxScore} ({parsedAnalysis.scorePercentage}%)
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <ChevronRight size={18} className="text-white/20 group-hover:text-white/80 transition-all transform group-hover:translate-x-1" />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
