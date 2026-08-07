import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate, UNSAFE_NavigationContext, MemoryRouter } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { ArrowLeft, Loader2, Award, Calendar, ChevronRight, CheckCircle2, XCircle, Code, Eye, X, Sparkles } from "lucide-react";

function CodingUserHistoryPortalContent() {
    const { userId } = useParams();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);
    const [fetchingReport, setFetchingReport] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                const res = await codingApi.getStudentHistory(userId);
                setHistory(res.data || []);
            } catch (err) {
                console.error("Error pulling history:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [userId]);

    const handleViewReport = async (responseId) => {
        try {
            setFetchingReport(true);
            const res = await codingApi.getReportDetails(responseId);
            setSelectedReport(res.data);
        } catch (err) {
            alert("Error retrieving coding report details from server.");
        } finally {
            setFetchingReport(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-400" size={32} />
            </div>
        );
    }

    const candidateName = history.length > 0 ? history[0].studentName : `Candidate #${userId}`;

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto space-y-6 font-sans">
            <Link to="/admin/coding/tracking" className="flex items-center gap-1.5 text-xs text-emerald-400 hover:underline">
                <ArrowLeft size={12} /> Return to Candidates List
            </Link>

            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                    <h1 className="text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
                        <Code className="text-emerald-400" size={24} /> {candidateName}&apos;s Submissions
                    </h1>
                    <p className="text-xs text-white/40 mt-1">Review candidate code responses, scores, and Gemini AI evaluation logs.</p>
                </div>
            </div>

            {history.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No coding assessment records logged for this candidate.</p>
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
                                className="p-5 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] rounded-2xl flex items-center justify-between group transition-all"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${
                                            item.status === 'Submitted' 
                                                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' 
                                                : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                        }`}>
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

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handleViewReport(item.id)}
                                        disabled={fetchingReport}
                                        className="inline-flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                                    >
                                        <Eye size={13} /> View AI Report
                                    </button>
                                    <button
                                        onClick={() => navigate(`/coding/report/${item.id}`)}
                                        className="p-2 text-white/30 hover:text-white transition-colors"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* REPORT VIEWER MODAL OVERLAY */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-end z-50 animate-fadeIn">
                    <div className="w-full max-w-3xl h-screen bg-[#0A0810] border-l border-white/10 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto relative animate-slideLeft">
                        <button
                            onClick={() => setSelectedReport(null)}
                            className="absolute top-6 right-6 p-2 text-white/40 hover:text-white border border-white/5 hover:border-white/10 rounded-xl bg-white/[0.02] transition-colors"
                        >
                            <X size={16} />
                        </button>

                        <div className="space-y-6">
                            <div>
                                <span className="text-[10px] font-mono tracking-widest uppercase text-emerald-400">Coding Assessment Evaluation (Admin View)</span>
                                <h3 className="text-xl font-bold mt-1">{selectedReport.quizTitle}</h3>
                                <p className="text-white/30 text-xs mt-1">Candidate: {selectedReport.studentName} • Session #{selectedReport.id}</p>
                            </div>

                            {(() => {
                                let parsed = null;
                                try { parsed = selectedReport.analysis ? JSON.parse(selectedReport.analysis) : null; } catch {}
                                const evals = parsed?.evaluations || [];
                                return (
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                                            <span className="text-xs text-white/60">Overall Score:</span>
                                            <span className="text-lg font-bold text-emerald-400">{parsed?.totalScore ?? 0} / {parsed?.maxScore ?? 0} ({parsed?.scorePercentage ?? 0}%)</span>
                                        </div>

                                        {evals.map((ev, idx) => (
                                            <div key={idx} className="bg-[#050408] border border-white/5 p-4 rounded-xl space-y-3 text-xs">
                                                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                    <span className="font-bold text-white">Q{idx + 1}: {ev.questionTitle}</span>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ev.score === 10 ? 'bg-emerald-500/10 text-emerald-400' : ev.score > 0 ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                                        {ev.score}/10 ({ev.logicStatus})
                                                    </span>
                                                </div>

                                                <div>
                                                    <span className="text-[10px] uppercase text-white/40 font-mono block mb-1">Submitted Code ({ev.language}):</span>
                                                    <pre className="bg-[#09070F] p-3 rounded-lg font-mono text-[11px] text-emerald-300 overflow-x-auto border border-white/5">
                                                        {ev.submittedCode || "// No code submitted"}
                                                    </pre>
                                                </div>

                                                {ev.feedback && (
                                                    <div className="bg-white/[0.02] p-3 rounded-lg border border-white/5 space-y-1">
                                                        <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                                                            <Sparkles size={11} /> Gemini Feedback
                                                        </span>
                                                        <p className="text-white/80 leading-relaxed text-[11px] whitespace-pre-line">{ev.feedback}</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function CodingUserHistoryPortal(props) {
    const hasRouter = useContext(UNSAFE_NavigationContext || null) !== null;
    return !hasRouter ? <MemoryRouter><CodingUserHistoryPortalContent {...props} /></MemoryRouter> : <CodingUserHistoryPortalContent {...props} />;
}
