import { useEffect, useState } from "react";
import { aptitudeApi } from "../../api/aptitude";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
<<<<<<< HEAD
import { BrainCircuit, Calendar, FileText, Play, Eye, Loader2, CheckCircle2, XCircle, ArrowLeft, RotateCw } from "lucide-react";
=======
import { BrainCircuit, Calendar, FileText, Play, Eye, X, Loader2, CheckCircle2, XCircle } from "lucide-react";
>>>>>>> master

export default function AptitudeStudentHub() {
    const { user } = useAuth();
    const [quizzes, setQuizzes] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    // Selected Report Modal View Overlay State parameters
    const [selectedReport, setSelectedReport] = useState(null);
    const [fetchingReport, setFetchingReport] = useState(false);

    useEffect(() => {
        loadHubData();
    }, []);

    const loadHubData = async () => {
        try {
            setLoading(true);
            const quizzesRes = await aptitudeApi.getAllQuizzes();
            const historyRes = await aptitudeApi.getStudentHistory(user.id);

            setQuizzes(quizzesRes.data.filter(q => q.isActive));
            setHistory(historyRes.data);
        } catch (err) {
            console.error("Error parsing hub data feeds.");
        } finally {
            setLoading(false);
        }
    };

    const handleViewReport = async (responseId) => {
        try {
            setFetchingReport(true);
            const res = await aptitudeApi.getReportDetails(responseId);
            setSelectedReport(res.data);
        } catch (err) {
            alert("Error retrieving analytical markdown response block.");
        } finally {
            setFetchingReport(false);
        }
    };

    // Technical is objectively scored - `analysis` holds a JSON-serialized
    // QuizEvaluationResultDto (score%, correct count, per-question green/red)
    // rather than free-text like Aptitude/Behavioral's Gemini output.
    const parsedEvaluation = (() => {
        if (!selectedReport?.analysis) return null;
        try {
            return JSON.parse(selectedReport.analysis);
        } catch {
            return null;
        }
    })();

    if (loading) return <div className="min-h-screen bg-ink flex items-center justify-center"><Loader2 className="animate-spin text-violet-500" size={32} /></div>;

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto space-y-12">

<<<<<<< HEAD
            <Link to="/technical-aptitude-hub" className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:underline">
                <ArrowLeft size={12} /> Back to Technical Aptitude Hub
            </Link>

=======
>>>>>>> master
            {/* SECTION A: AVAILABLE LIVE ASSESSMENTS */}
            <div>
                <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                    <BrainCircuit className="text-violet-400" size={18} /> Active Aptitude Assessment Modules
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
<<<<<<< HEAD
                    {quizzes.map(q => {
                        const inProgressAttempt = history.find(h => h.quizId === q.id && h.status === "InProgress");
                        return (
                            <div key={q.id} className="p-5 border border-white/5 bg-white/[0.01] rounded-2xl flex items-center justify-between gap-4">
                                <div>
                                    <h3 className="font-semibold text-sm">{q.title}</h3>
                                    <p className="text-xs text-white/40 mt-1 line-clamp-1">{q.description}</p>
                                    <span className="inline-block mt-3 text-[10px] bg-white/5 px-2.5 py-1 rounded-md text-white/60">{q.durationInMinutes} Minutes Limit</span>
                                </div>
                                <Link
                                    to={`/aptitude/quizzes/${q.id}/take`}
                                    className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shrink-0 ${inProgressAttempt ? 'bg-amber-600 hover:bg-amber-500' : 'bg-violet-600 hover:bg-violet-500'}`}
                                >
                                    {inProgressAttempt
                                        ? <><RotateCw size={12} /> Resume Test</>
                                        : <><Play size={12} fill="currentColor" /> Launch Test</>}
                                </Link>
                            </div>
                        );
                    })}
=======
                    {quizzes.map(q => (
                        <div key={q.id} className="p-5 border border-white/5 bg-white/[0.01] rounded-2xl flex items-center justify-between gap-4">
                            <div>
                                <h3 className="font-semibold text-sm">{q.title}</h3>
                                <p className="text-xs text-white/40 mt-1 line-clamp-1">{q.description}</p>
                                <span className="inline-block mt-3 text-[10px] bg-white/5 px-2.5 py-1 rounded-md text-white/60">{q.durationInMinutes} Minutes Limit</span>
                            </div>
                            <Link to={`/aptitude/quizzes/${q.id}/take`} className="flex items-center gap-1.5 text-xs font-semibold bg-violet-600 hover:bg-violet-500 px-4 py-2.5 rounded-xl transition-all shrink-0">
                                <Play size={12} fill="currentColor" /> Launch Test
                            </Link>
                        </div>
                    ))}
>>>>>>> master
                </div>
            </div>

            {/* SECTION B: SYSTEM HISTORY & VIEW REPORTE ENGINE ROW LIST MATRIX */}
            <div>
                <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                    <FileText className="text-indigo-400" size={18} /> Examination Submission Index
                </h2>
                {history.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-white/5 rounded-2xl bg-white/[0.01] text-xs text-white/30">
                        No historical assessment entries tracked on this profile index yet.
                    </div>
                ) : (
                    <div className="border border-white/5 rounded-xl bg-white/[0.01] overflow-hidden text-xs">
                        <div className="grid grid-cols-4 p-4 bg-white/[0.02] border-b border-white/5 font-semibold text-white/40 uppercase tracking-wider text-[10px]">
                            <div>Assessment Engine Title</div>
                            <div>Execution Window Timestamp</div>
                            <div>Status Metrics</div>
                            <div className="text-right">Action Gateway</div>
                        </div>
                        <div className="divide-y divide-white/5">
                            {history.map(row => (
                                <div key={row.id} className="grid grid-cols-4 p-4 items-center hover:bg-white/[0.005] transition-colors">
                                    <div className="font-medium text-white">{row.quizTitle}</div>
                                    <div className="text-white/50 flex items-center gap-1.5"><Calendar size={12} /> {new Date(row.startedAt).toLocaleDateString()}</div>
                                    <div>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${row.status === 'Submitted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                            {row.status}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        {row.status === "Submitted" && (
                                            <button onClick={() => handleViewReport(row.id)} className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all font-medium text-white/80 hover:text-white">
                                                <Eye size={12} /> View Intelligence Report
                                            </button>
                                        )}
<<<<<<< HEAD
                                        {row.status === "InProgress" && (
                                            <Link to={`/aptitude/quizzes/${row.quizId}/take`} className="inline-flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 px-3 py-1.5 rounded-lg transition-all font-medium text-amber-400">
                                                <RotateCw size={12} /> Resume Test
                                            </Link>
                                        )}
=======
>>>>>>> master
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* BEAUTIFUL REPORT VIEWER ACCORDION OVERLAY CANVAS MODAL CONTAINER */}
            {selectedReport && (
<<<<<<< HEAD
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xl flex items-center justify-end z-50 animate-fadeIn" onClick={() => setSelectedReport(null)}>
                    <div className="w-full max-w-2xl h-screen bg-[#0A0810] border-l border-white/10 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto relative animate-slideLeft" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setSelectedReport(null)} className="absolute top-6 right-6 flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white/60 hover:text-white border border-white/5 hover:border-white/10 rounded-xl bg-white/[0.02] transition-colors">
                            <ArrowLeft size={14} /> Back
=======
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-end z-50 animate-fadeIn">
                    <div className="w-full max-w-2xl h-screen bg-[#0A0810] border-l border-white/10 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto relative animate-slideLeft">
                        <button onClick={() => setSelectedReport(null)} className="absolute top-6 right-6 p-2 text-white/40 hover:text-white border border-white/5 hover:border-white/10 rounded-xl bg-white/[0.02] transition-colors">
                            <X size={16} />
>>>>>>> master
                        </button>

                        <div className="space-y-6">
                            <div>
                                <span className="text-[10px] font-mono tracking-widest uppercase text-violet-400">Aptitude Assessment Report</span>
                                <h3 className="text-xl font-bold mt-1">{selectedReport.quizTitle}</h3>
                                <p className="text-white/30 text-xs mt-1">Submission ID: #{selectedReport.id}</p>
                            </div>

                            {parsedEvaluation ? (
                                <>
                                    <div className="flex items-center gap-4 bg-white/[0.01] border border-white/5 rounded-xl p-5">
                                        <div className="text-3xl font-bold text-violet-400">{parsedEvaluation.scorePercentage}%</div>
                                        <div className="text-xs text-white/50">
                                            {parsedEvaluation.correctCount} of {parsedEvaluation.totalQuestions} correct
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {(parsedEvaluation.evaluations || []).map((ev, idx) => (
                                            <div
                                                key={ev.questionId ?? idx}
                                                className={`p-4 rounded-xl border text-xs ${ev.isCorrect ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}
                                            >
                                                <div className="flex items-start gap-2">
                                                    {ev.isCorrect ? (
                                                        <CheckCircle2 size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                                                    ) : (
                                                        <XCircle size={14} className="text-rose-400 mt-0.5 shrink-0" />
                                                    )}
                                                    <div className="space-y-1">
                                                        <p className="text-white/80">{ev.questionText}</p>
                                                        <p className="text-white/40">Your answer: <span className="text-white/70">{ev.submittedAnswer || "—"}</span></p>
                                                        {!ev.isCorrect && (
                                                            <p className="text-white/40">Correct answer: <span className="text-emerald-400">{ev.correctAnswer}</span></p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="bg-white/[0.01] border border-white/5 rounded-xl p-5 text-xs text-white/40">
                                    Score breakdown is being compiled...
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}