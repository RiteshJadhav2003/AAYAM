import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { behavioralApi } from "../../api/behavioral";
import { Loader2, ArrowLeft, Brain, Sparkles, CheckCircle2, ShieldAlert } from "lucide-react";

export default function BehavioralReportView() {
    const { responseId } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                setLoading(true);
                const res = await behavioralApi.getReportDetails(responseId);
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
                <Link to="/behavioral/history" className="text-xs bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-violet-400 hover:underline">
                    Back to History Index
                </Link>
            </div>
        );
    }

    // Attempt to handle clean text mapping out pure descriptions if Gemini string has JSON fragments
    const getCleanAnalysisText = () => {
        const rawAnalysis = report.geminiAnalysis || "";
        if (!rawAnalysis) return "Compiling analytical psychological profile description nodes...";

        try {
            // Check if it's stored as raw stringified JSON inside the text column
            const parsed = JSON.parse(rawAnalysis);

            // If it parsed successfully as JSON, render the string values inside paragraphs
            if (parsed.candidate_evaluation || parsed.psychological_executive_critique) {
                const evalData = parsed.candidate_evaluation || parsed;
                return evalData.psychological_executive_critique || evalData.summary || rawAnalysis;
            }
        } catch {
            // If it's pure descriptive raw string markdown text, pass it forward cleanly
            return rawAnalysis;
        }
        return rawAnalysis;
    };

    const cleanAnalysisText = getCleanAnalysisText();

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 md:p-12 max-w-4xl mx-auto space-y-8 animate-fadeIn">

            {/* Header Path Tracker */}
            <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div>
                    <Link to="/behavioral/history" className="flex items-center gap-1.5 text-xs text-violet-400 hover:underline mb-2">
                        <ArrowLeft size={12} /> View Complete Submission History
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">{report.behavioralQuiz?.title || "Behavioral Diagnostic Report"}</h1>
                    <p className="text-xs text-white/40 mt-1 font-mono">Evaluation Instance Token Reference: #{report.id}</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold">
                    Analysis Completed
                </div>
            </div>

            {/* Core Summary Card - Description Profile View */}
            <div className="bg-[#0D0B14] border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-6">
                <div className="absolute top-0 left-0 h-full w-[3px] bg-gradient-to-b from-violet-500 to-indigo-600" />

                <div className="flex items-start gap-3">
                    <Brain className="text-violet-400 shrink-0 mt-0.5" size={20} />
                    <div className="space-y-1">
                        <h2 className="text-sm font-bold uppercase text-white/60 tracking-wider text-[11px]">Executive Psychological Critique</h2>
                        <p className="text-xs text-white/40 leading-relaxed">
                            Continuous soft-skills competency assessment mapping behavioral trends down against simulated real-world critical environment nodes.
                        </p>
                    </div>
                </div>

                {/* Main Descriptive Block Panel */}
                <div className="bg-white/[0.01] border border-white/5 rounded-xl p-5 text-sm text-white/80 leading-relaxed font-sans whitespace-pre-wrap break-words selection:bg-violet-500/30">
                    {cleanAnalysisText}
                </div>
            </div>

            {/* Bottom Actions Row Gateway */}
            <div className="flex justify-end pt-2">
                <Link to="/dashboard" className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-lg transition-all">
                    Return to Student Dashboard
                </Link>
            </div>
        </div>
    );
}