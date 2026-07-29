import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { technicalApi } from "../../api/technical";
import { Terminal, ArrowLeft, Loader2, ArrowRight, PlayCircle, FileText } from "lucide-react";

export default function TechnicalAptitude() {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                setLoading(true);
                const res = await technicalApi.getAllQuizzes();
                const activeQuizzes = res.data.filter(q => q.isActive);
                setQuizzes(activeQuizzes);
            } catch (err) {
                setError("Failed to load technical assessments.");
            } finally {
                setLoading(false);
            }
        };
        fetchQuizzes();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white flex items-center justify-center">
                <Loader2 className="animate-spin text-cyan-500" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto">
            {/* Navigation Header */}
            <div className="border-b border-white/5 pb-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <Link to="/dashboard" className="flex items-center gap-1.5 text-xs text-cyan-400 hover:underline mb-2">
                        <ArrowLeft size={12} /> Back to Dashboard
                    </Link>
                    <h2 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Terminal className="text-cyan-400" size={24} /> Technical Assessment Hub
                    </h2>
                    <p className="text-xs text-white/40 mt-1">
                        Select an open matrix sequence below to evaluate technical proficiency and problem-solving skills.
                    </p>
                </div>

                {/* 🔗 ADDED: Quick gateway link to view past evaluations & intelligence reports */}
                <Link
                    to="/technical-aptitude/history"
                    className="flex items-center gap-2 text-xs font-medium bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 px-4 py-2.5 rounded-xl transition-all text-white/80 self-start md:self-auto"
                >
                    <FileText size={14} className="text-indigo-400" />
                    View Technical History
                </Link>
            </div>

            {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs mb-6">
                    {error}
                </div>
            )}

            {/* Grid display layout */}
            {quizzes.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No technical assessments are currently open.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="border border-white/5 rounded-xl p-5 bg-white/[0.01] flex flex-col justify-between hover:border-white/10 transition-all">
                            <div>
                                <h3 className="text-sm font-semibold text-white/90">{quiz.title}</h3>
                                <p className="text-xs text-white/40 mt-1 line-clamp-2 leading-relaxed">
                                    {quiz.description || "No description available for this assessment."}
                                </p>
                                <div className="mt-3 text-[10px] text-white/30 font-mono">
                                    Duration: {quiz.durationInMinutes || 15} mins max
                                </div>
                            </div>

                            <div className="mt-5 pt-4 border-t border-white/5 flex justify-end">
                                <Link
                                    to={`/technical-quizzes/${quiz.id}/take`}
                                    className="flex items-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-cyan-600 border border-white/10 hover:border-cyan-500 px-4 py-2 rounded-xl transition-all group"
                                >
                                    <PlayCircle size={14} className="group-hover:text-white text-cyan-400" />
                                    Start Assessment <ArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}