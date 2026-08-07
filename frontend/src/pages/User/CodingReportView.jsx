import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { ArrowLeft, Loader2, Award, CheckCircle2, XCircle, AlertTriangle, Code, Sparkles, Calendar, User } from "lucide-react";

export default function CodingReportView() {
    const { responseId } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchReport();
    }, [responseId]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            const res = await codingApi.getReportDetails(responseId);
            setReport(res.data);
        } catch (err) {
            setError("Failed to load coding assessment evaluation report.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#07050A] text-white flex flex-col items-center justify-center p-6">
                <Loader2 className="animate-spin text-emerald-400 mb-3" size={32} />
                <p className="text-white/40 text-xs">Evaluating assessment score & loading Gemini AI report...</p>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-[#07050A] text-white flex flex-col items-center justify-center p-6">
                <p className="text-rose-400 text-sm mb-4">{error || "Report unavailable."}</p>
                <Link to="/coding/quizzes" className="text-xs bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl">
                    Back to Coding Assessments
                </Link>
            </div>
        );
    }

    let parsedAnalysis = null;
    try {
        parsedAnalysis = report.analysis ? JSON.parse(report.analysis) : null;
    } catch {
        parsedAnalysis = null;
    }

    const evaluations = parsedAnalysis?.evaluations || [];
    const totalScore = parsedAnalysis?.totalScore ?? 0;
    const maxScore = parsedAnalysis?.maxScore ?? 0;
    const scorePercentage = parsedAnalysis?.scorePercentage ?? 0;

    const getStatusBadge = (evalItem) => {
        const itemMax = evalItem.maxScore || 10;
        const status = evalItem.status || (evalItem.score === itemMax ? "Correct" : evalItem.score > 0 ? "Partial" : "Incorrect");

        if (status === "Correct") {
            return (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={13} /> Correct ({evalItem.score}/{itemMax})
                </span>
            );
        } else if (status === "Partial") {
            return (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <AlertTriangle size={13} /> Partial ({evalItem.score}/{itemMax})
                </span>
            );
        } else if (status === "Empty") {
            return (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md bg-slate-500/10 text-slate-400 border border-slate-500/20">
                    <XCircle size={13} /> Empty (0/{itemMax})
                </span>
            );
        } else {
            return (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <XCircle size={13} /> Incorrect (0/{itemMax})
                </span>
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#07050A] text-white p-8 max-w-5xl mx-auto font-sans space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div>
                    <Link to="/coding/quizzes" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors mb-2">
                        <ArrowLeft size={13} /> Back to Coding Assessments
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                        <Code className="text-emerald-400" size={28} /> Assessment Evaluation Report
                    </h1>
                    <p className="text-xs text-white/40 mt-1">
                        Contest: <span className="text-white font-medium">{report.quizTitle}</span> • Candidate: <span className="text-white font-medium">{report.studentName}</span>
                    </p>
                </div>
            </div>

            {/* Score Overview Card */}
            <div className="bg-gradient-to-br from-[#0D0B14] to-[#130E22] border border-emerald-500/20 rounded-2xl p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                        <Sparkles size={14} /> Gemini AI Code Evaluation Complete
                    </div>
                    <h2 className="text-2xl font-extrabold text-white">
                        Assessment Result Summary
                    </h2>
                    <p className="text-xs text-white/50">
                        Evaluated at {report.submittedAt ? new Date(report.submittedAt).toLocaleString() : "Just now"}
                    </p>
                </div>

                <div className="flex items-center gap-6 bg-white/[0.02] border border-white/10 px-8 py-5 rounded-2xl">
                    <div className="text-center">
                        <span className="block text-3xl font-extrabold text-emerald-400">{totalScore} / {maxScore}</span>
                        <span className="text-[11px] text-white/40 uppercase tracking-wider font-semibold">Total Score</span>
                    </div>
                    <div className="h-10 w-[1px] bg-white/10" />
                    <div className="text-center">
                        <span className="block text-3xl font-extrabold text-white">{scorePercentage}%</span>
                        <span className="text-[11px] text-white/40 uppercase tracking-wider font-semibold">Accuracy</span>
                    </div>
                </div>
            </div>

            {/* Question Breakdown List */}
            <div className="space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="text-emerald-400" size={20} /> Code Submissions & AI Feedback Breakdown
                </h3>

                {evaluations.length === 0 ? (
                    <p className="text-white/40 text-xs">No detailed question evaluations found for this submission.</p>
                ) : (
                    evaluations.map((evalItem, idx) => (
                        <div key={idx} className="bg-[#0D0B14] border border-white/5 rounded-2xl p-6 space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/5 pb-4">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xs">
                                        Q{idx + 1}
                                    </span>
                                    <h4 className="font-bold text-white text-base">{evalItem.questionTitle}</h4>
                                </div>
                                <div>{getStatusBadge(evalItem)}</div>
                            </div>

                            {/* Submitted Code Block */}
                            <div>
                                <span className="text-[10px] uppercase font-bold tracking-wider text-white/40 block mb-1.5">
                                    Candidate Submitted Code ({evalItem.language || "java"})
                                </span>
                                <pre className="bg-[#050408] border border-white/10 text-emerald-300 p-4 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed">
                                    {evalItem.submittedCode || "// No code submitted."}
                                </pre>
                            </div>

                            {/* Gemini AI Feedback Review */}
                            {(evalItem.description || evalItem.feedback) && (
                                <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl space-y-1">
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
                                        <Sparkles size={12} /> Gemini AI Code Review & Feedback
                                    </span>
                                    <p className="text-xs text-white/80 leading-relaxed whitespace-pre-line">
                                        {evalItem.description || evalItem.feedback}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
