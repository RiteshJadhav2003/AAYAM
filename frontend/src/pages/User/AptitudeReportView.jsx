import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { aptitudeApi } from "../../api/aptitude";
import { Loader2, ArrowLeft, BrainCircuit, CheckCircle2, XCircle } from "lucide-react";

export default function AptitudeReportView() {
    const { responseId } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                setLoading(true);
                const res = await aptitudeApi.getReportDetails(responseId);
                setReport(res.data);
            } catch (err) {
                setError("Failed to fetch evaluation metrics for this record instance.");
            } finally {
                setLoading(false);
            }
        };
        fetchReportData();
    }, [responseId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white flex items-center justify-center">
                <Loader2 className="animate-spin text-violet-500" size={32} />
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-8 flex flex-col items-center justify-center space-y-4">
                <p className="text-sm text-rose-400">{error || "Report instance mismatch error."}</p>
                <Link to="/aptitude/history" className="text-xs bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-violet-400 hover:underline">
                    Back to History Index
                </Link>
            </div>
        );
    }

    let evaluation = null;
    try {
        evaluation = report.analysis ? JSON.parse(report.analysis) : null;
    } catch {
        evaluation = null;
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 md:p-12 max-w-4xl mx-auto space-y-8 animate-fadeIn">

            <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div>
                    <Link to="/aptitude/history" className="flex items-center gap-1.5 text-xs text-violet-400 hover:underline mb-2">
                        <ArrowLeft size={12} /> View Complete Submission History
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">{report.quizTitle || "Aptitude Assessment Report"}</h1>
                    <p className="text-xs text-white/40 mt-1 font-mono">Evaluation Instance Token Reference: #{report.id}</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold">
                    Analysis Completed
                </div>
            </div>

            <div className="bg-[#0D0B14] border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-6">
                <div className="absolute top-0 left-0 h-full w-[3px] bg-gradient-to-b from-violet-500 to-violet-700" />

                <div className="flex items-start gap-3">
                    <BrainCircuit className="text-violet-400 shrink-0 mt-0.5" size={20} />
                    <div className="space-y-1">
                        <h2 className="text-sm font-bold uppercase text-white/60 tracking-wider text-[11px]">Score Summary</h2>
                        <p className="text-xs text-white/40 leading-relaxed">
                            Objective, auto-scored assessment against each question's correct answer.
                        </p>
                    </div>
                </div>

                {evaluation ? (
                    <>
                        <div className="flex items-center gap-4 bg-white/[0.01] border border-white/5 rounded-xl p-5">
                            <div className="text-4xl font-bold text-violet-400">{evaluation.scorePercentage}%</div>
                            <div className="text-sm text-white/50">
                                {evaluation.correctCount} of {evaluation.totalQuestions} correct
                            </div>
                        </div>

                        <div className="space-y-3">
                            {(evaluation.evaluations || []).map((ev, idx) => (
                                <div
                                    key={ev.questionId ?? idx}
                                    className={`p-4 rounded-xl border text-sm ${ev.isCorrect ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}
                                >
                                    <div className="flex items-start gap-2">
                                        {ev.isCorrect ? (
                                            <CheckCircle2 size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                                        ) : (
                                            <XCircle size={16} className="text-rose-400 mt-0.5 shrink-0" />
                                        )}
                                        <div className="space-y-1">
                                            <p className="text-white/80">{ev.questionText}</p>
                                            <p className="text-white/40 text-xs">Your answer: <span className="text-white/70">{ev.submittedAnswer || "—"}</span></p>
                                            {!ev.isCorrect && (
                                                <p className="text-white/40 text-xs">Correct answer: <span className="text-emerald-400">{ev.correctAnswer}</span></p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="bg-white/[0.01] border border-white/5 rounded-xl p-5 text-sm text-white/40">
                        Score breakdown is being compiled...
                    </div>
                )}
            </div>

            <div className="flex justify-end pt-2">
                <Link to="/dashboard" className="bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-lg transition-all">
                    Return to Student Dashboard
                </Link>
            </div>
        </div>
    );
}
