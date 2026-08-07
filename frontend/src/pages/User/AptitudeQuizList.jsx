import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { aptitudeApi } from "../../api/aptitude";
import { Calculator, ArrowLeft, Loader2, ArrowRight, PlayCircle, FileText, Trophy } from "lucide-react";

export default function AptitudeQuizList() {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                setLoading(true);
                const res = await aptitudeApi.getAllQuizzes();
                const activeQuizzes = res.data.filter(q => q.isActive);
                setQuizzes(activeQuizzes);
            } catch (err) {
                setError("Failed to load aptitude quizzes.");
            } finally {
                setLoading(false);
            }
        };
        fetchQuizzes();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white flex items-center justify-center">
                <Loader2 className="animate-spin text-violet-500" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto">
            {/* Navigation Header */}
            <div className="border-b border-white/5 pb-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <Link to="/dashboard" className="flex items-center gap-1.5 text-xs text-violet-400 hover:underline mb-2">
                        <ArrowLeft size={12} /> Back to Dashboard
                    </Link>
                    <h2 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Calculator className="text-violet-400" size={24} /> Aptitude Assessment Hub
                    </h2>
                    <p className="text-xs text-white/40 mt-1">
                        Select an aptitude quiz below to evaluate your quantitative, logical reasoning, and analytical skills.
                    </p>
                </div>

                <div className="flex items-center gap-3 self-start md:self-auto">
                    <Link
                        to="/admin/assignments/leaderboard?category=aptitude"
                        className="flex items-center gap-2 text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-4 py-2.5 rounded-xl transition-all text-amber-300"
                    >
                        <Trophy size={14} className="text-amber-400" />
                        Leaderboard
                    </Link>
                    <Link
                        to="/aptitude/history"
                        className="flex items-center gap-2 text-xs font-medium bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 px-4 py-2.5 rounded-xl transition-all text-white/80"
                    >
                        <FileText size={14} className="text-indigo-400" />
                        View History
                    </Link>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs mb-6">
                    {error}
                </div>
            )}

            {/* Grid display layout */}
            {quizzes.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No aptitude quizzes are available at the moment.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="border border-white/5 rounded-xl p-5 bg-white/[0.01] flex flex-col justify-between hover:border-white/10 transition-all">
                            <div>
                                <h3 className="text-sm font-semibold text-white/90">{quiz.title}</h3>
                                <p className="text-xs text-white/40 mt-1 line-clamp-2 leading-relaxed">
                                    {quiz.description || "No description available for this aptitude quiz."}
                                </p>
                                <div className="mt-3 text-[10px] text-white/30 font-mono">
                                    Duration: {quiz.durationInMinutes || 15} mins max
                                </div>
                            </div>

                            <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                                <Link
                                    to={`/admin/assignments/leaderboard?category=aptitude&quizId=${quiz.id}`}
                                    className="flex items-center gap-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 hover:text-amber-200 px-3.5 py-2 rounded-xl transition-all"
                                >
                                    <Trophy size={13} className="text-amber-400" /> Leaderboard
                                </Link>
                                <Link
                                    to={`/aptitude/quizzes/${quiz.id}/take`}
                                    className="flex items-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-violet-600 border border-white/10 hover:border-violet-500 px-4 py-2 rounded-xl transition-all group"
                                >
                                    <PlayCircle size={14} className="group-hover:text-white text-violet-400" />
                                    Start Quiz <ArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}