// Filename: src/pages/admin/TechnicalUserHistoryPortal.jsx
import { useEffect, useState, useContext } from "react";
import { useParams, Link, UNSAFE_NavigationContext, MemoryRouter } from "react-router-dom";
import { technicalApi } from "../../api/technical";
import { ArrowLeft, Loader2, FileText, Calendar, Eye, X, CheckCircle2, XCircle } from "lucide-react";

function TechnicalUserHistoryContent() {
    const { userId } = useParams();
    const [history, setHistory] = useState([]);
    const [candidateName, setCandidateName] = useState("");
    const [loading, setLoading] = useState(true);

    // Selected Report Modal View Overlay State parameters
    const [selectedReport, setSelectedReport] = useState(null);
    const [fetchingReport, setFetchingReport] = useState(false);

    useEffect(() => {
        const fetchCandidateMatrixData = async () => {
            try {
                setLoading(true);

                // 1. Fetch historical metrics for this precise student via your API engine
                const historyRes = await technicalApi.getStudentHistory(userId);
                setHistory(historyRes.data);

                // 2. Set dynamic title info if historical columns exist
                if (historyRes.data && historyRes.data.length > 0) {
                    setCandidateName(historyRes.data[0].studentName || `Candidate #${userId}`);
                }
            } catch (err) {
                console.error("Error parsing profile candidate history feeds:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchCandidateMatrixData();
    }, [userId]);

    const handleViewReport = async (responseId) => {
        try {
            setFetchingReport(true);
            const res = await technicalApi.getReportDetails(responseId);
            setSelectedReport(res.data);
        } catch (err) {
            alert("Error retrieving analytical markdown response block from server.");
        } finally {
            setFetchingReport(false);
        }
    };

    // Technical is objectively scored - `analysis` holds a JSON-serialized
    // QuizEvaluationResultDto rather than free-text.
    const parsedEvaluation = (() => {
        if (!selectedReport?.analysis) return null;
        try {
            return JSON.parse(selectedReport.analysis);
        } catch {
            return null;
        }
    })();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center">
                <Loader2 className="animate-spin text-cyan-500" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto space-y-6">

            {/* NAVIGATION HEADER CORNER */}
            <div>
                <Link to="/admin/technical/tracking" className="flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
                    <ArrowLeft size={12} /> Back to Candidates List
                </Link>
            </div>

            {/* SECTION B STYLE: SYSTEM HISTORY INDEX PANEL */}
            <div>
                <div className="mb-6">
                    <h2 className="font-display text-xl font-bold flex items-center gap-2">
                        <FileText className="text-indigo-400" size={18} />
                        Examination Submission Index: <span className="text-cyan-400 font-medium">{candidateName || `User ID #${userId}`}</span>
                    </h2>
                    <p className="text-xs text-white/40 mt-1">Administrative logging view for platform evaluation entries.</p>
                </div>

                {history.length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.01] text-xs text-white/30">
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
                                    <div className="text-white/50 flex items-center gap-1.5">
                                        <Calendar size={12} /> {new Date(row.startedAt).toLocaleDateString()}
                                    </div>
                                    <div>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${row.status === 'Submitted'
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                            }`}>
                                            {row.status}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        {row.status === "Submitted" && (
                                            <button
                                                onClick={() => handleViewReport(row.id)}
                                                disabled={fetchingReport}
                                                className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all font-medium text-white/80 hover:text-white disabled:opacity-50"
                                            >
                                                {fetchingReport ? <Loader2 size={12} className="animate-spin" /> : <Eye size={12} />}
                                                View Intelligence Report
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* REPORT VIEWER CANVAS OVERLAY SIDE MODAL */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-end z-50 animate-fadeIn">
                    <div className="w-full max-w-2xl h-screen bg-[#0A0810] border-l border-white/10 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto relative animate-slideLeft">
                        <button
                            onClick={() => setSelectedReport(null)}
                            className="absolute top-6 right-6 p-2 text-white/40 hover:text-white border border-white/5 hover:border-white/10 rounded-xl bg-white/[0.02] transition-colors"
                        >
                            <X size={16} />
                        </button>

                        <div className="space-y-6">
                            <div>
                                <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">Technical Assessment Report (Admin View)</span>
                                <h3 className="text-xl font-bold mt-1">{selectedReport.quizTitle}</h3>
                                <p className="text-white/30 text-xs mt-1">Submission ID: #{selectedReport.id}</p>
                            </div>

                            {parsedEvaluation ? (
                                <>
                                    <div className="flex items-center gap-4 bg-white/[0.01] border border-white/5 rounded-xl p-5">
                                        <div className="text-3xl font-bold text-cyan-400">{parsedEvaluation.scorePercentage}%</div>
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
                                                        <p className="text-white/40">Submitted answer: <span className="text-white/70">{ev.submittedAnswer || "—"}</span></p>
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

export default function TechnicalUserHistoryPortal(props) {
    const hasRouter = useContext(UNSAFE_NavigationContext || null) !== null;
    return !hasRouter ? <MemoryRouter><TechnicalUserHistoryContent {...props} /></MemoryRouter> : <TechnicalUserHistoryContent {...props} />;
}