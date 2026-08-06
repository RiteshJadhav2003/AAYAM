import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    ArrowLeft, Download, Sparkles, CheckCircle, Shield, Award, FileText,
    TrendingUp, AlertTriangle, Send, RefreshCw, Layers
} from "lucide-react";
import {
    getAdminSubmissionById, triggerAiEvaluation, evaluateOrOverrideSubmission, getDownloadFileUrl
} from "../../api/assignment";

export default function AdminAssignmentEvaluationPage() {
    const { submissionId } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [aiRunning, setAiRunning] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [finalMarks, setFinalMarks] = useState("");
    const [teacherFeedback, setTeacherFeedback] = useState("");

    useEffect(() => {
        loadData();
    }, [submissionId]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await getAdminSubmissionById(submissionId);
            const data = res.data;
            setSubmission(data);
            if (data.evaluation) {
                setFinalMarks(data.evaluation.finalMarks ?? data.evaluation.aiMarks ?? "");
                setTeacherFeedback(data.evaluation.teacherFeedback || "");
            }
        } catch (err) {
            console.error("Failed to load submission:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleRunAi = async () => {
        setAiRunning(true);
        try {
            await triggerAiEvaluation(submissionId);
            await loadData();
        } catch (err) {
            alert("AI Evaluation failed: " + (err.response?.data?.message || err.message));
        } finally {
            setAiRunning(false);
        }
    };

    const handleSaveEvaluation = async (publish = false) => {
        if (finalMarks === "" || isNaN(finalMarks)) {
            alert("Please enter valid final marks.");
            return;
        }

        setSubmitting(true);
        try {
            await evaluateOrOverrideSubmission(submissionId, {
                finalMarks: parseFloat(finalMarks),
                teacherFeedback,
                publish
            });

            alert(publish ? "Evaluation published successfully! Results are now visible to the student." : "Draft evaluation saved.");
            navigate("/admin/assignments/submissions");
        } catch (err) {
            alert("Failed to save evaluation: " + (err.response?.data?.message || err.message));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 flex items-center justify-center">
                <div className="text-white/50 text-sm">Loading submission & AI evaluation details...</div>
            </div>
        );
    }

    if (!submission) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-4xl mx-auto">
                <div className="text-rose-400 text-sm">Submission not found.</div>
            </div>
        );
    }

    const evalData = submission.evaluation;
    const maxMarks = submission.maxMarks || 100;

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/admin/assignments/submissions"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Submissions
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display">Evaluate Submission</h1>
                    <p className="text-white/50 text-sm mt-1">
                        Review candidate work, examine Gemini AI score & feedback, override marks if needed, and publish.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleRunAi}
                        disabled={aiRunning}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-semibold transition-all"
                    >
                        <Sparkles size={15} /> {aiRunning ? "Running AI..." : "Re-Run Gemini AI"}
                    </button>
                    <button
                        onClick={() => handleSaveEvaluation(false)}
                        disabled={submitting}
                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 transition-all"
                    >
                        Save Draft
                    </button>
                    <button
                        onClick={() => handleSaveEvaluation(true)}
                        disabled={submitting}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all"
                    >
                        <Send size={15} /> Publish Results
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Student Submission Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                            <FileText size={18} className="text-violet-400" /> Student & File Details
                        </h2>

                        <div>
                            <div className="text-white/40 text-[11px]">Student Name</div>
                            <div className="text-sm font-semibold text-white mt-0.5">{submission.studentName}</div>
                            <div className="text-xs text-white/50">{submission.studentEmail}</div>
                        </div>

                        <div>
                            <div className="text-white/40 text-[11px]">Assignment Title</div>
                            <div className="text-xs font-medium text-white/90 mt-0.5">{submission.assignmentTitle}</div>
                            <div className="text-xs text-violet-400 mt-0.5 font-semibold">Max Marks: {maxMarks} pts</div>
                        </div>

                        <div className="pt-2">
                            <div className="text-white/40 text-[11px] mb-1">Uploaded Submission File</div>
                            {submission.uploadedFileName ? (
                                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                                    <div className="truncate pr-2">
                                        <div className="text-xs font-medium text-white truncate">{submission.uploadedFileName}</div>
                                        <div className="text-[10px] text-white/40">{Math.round((submission.fileSizeBytes || 0) / 1024)} KB</div>
                                    </div>
                                    <a
                                        href={getDownloadFileUrl(submission.storedFileName)}
                                        download
                                        className="p-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-white transition-all shadow-md flex-shrink-0"
                                        title="Download File"
                                    >
                                        <Download size={14} />
                                    </a>
                                </div>
                            ) : (
                                <div className="text-xs text-white/40 italic">No file attached</div>
                            )}
                        </div>

                        <div className="text-[11px] text-white/40 pt-2 border-t border-white/5">
                            Submitted on: {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : "N/A"}
                        </div>
                    </div>
                </div>

                {/* Right Column: AI Evaluation + Teacher Override */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Gemini AI Summary Card */}
                    <div className="bg-gradient-to-br from-purple-900/20 via-indigo-900/10 to-transparent border border-purple-500/30 rounded-2xl p-6 shadow-xl space-y-4">
                        <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
                            <div className="flex items-center gap-2 text-purple-300 font-bold text-base">
                                <Sparkles size={18} className="text-purple-400" /> Gemini AI Automated Evaluation
                            </div>
                            {evalData?.confidenceScore && (
                                <span className="text-[11px] bg-purple-500/20 text-purple-300 px-2.5 py-1 rounded-md border border-purple-500/30 font-semibold">
                                    Confidence: {Math.round((evalData.confidenceScore || 0) * 100)}%
                                </span>
                            )}
                        </div>

                        {evalData ? (
                            <div className="space-y-4 text-xs">
                                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                    <div>
                                        <div className="text-white/40 text-[11px]">AI Generated Marks</div>
                                        <div className="text-2xl font-bold text-purple-300">
                                            {evalData.aiMarks} <span className="text-sm font-normal text-white/50">/ {maxMarks}</span>
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-white/10 mx-2" />
                                    <div>
                                        <div className="text-white/40 text-[11px]">Evaluated Score Percentage</div>
                                        <div className="text-lg font-bold text-emerald-400">
                                            {Math.round((evalData.aiMarks / maxMarks) * 100)}%
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="font-semibold text-white/80 mb-1">AI Evaluation Feedback</div>
                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-white/80 text-xs leading-relaxed whitespace-pre-wrap">
                                        {evalData.aiFeedback || "No AI feedback recorded."}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                                            <TrendingUp size={14} /> Key Strengths
                                        </div>
                                        <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/20 text-emerald-200/90 text-xs">
                                            {evalData.strengths || "Satisfies basic requirements."}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                                            <AlertTriangle size={14} /> Areas for Improvement
                                        </div>
                                        <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 text-amber-200/90 text-xs">
                                            {evalData.weaknesses || "Can add deeper technical explanations."}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6 text-white/50 text-xs">
                                No AI evaluation generated yet. Click "Re-Run Gemini AI" above to run token-optimized evaluation.
                            </div>
                        )}
                    </div>

                    {/* Teacher Manual Override Card */}
                    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                            <Award size={18} className="text-emerald-400" /> Teacher Review & Grade Override
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-white/80 mb-1">
                                    Final Marks (Out of {maxMarks}) *
                                </label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    max={maxMarks}
                                    value={finalMarks}
                                    onChange={(e) => setFinalMarks(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-violet-500"
                                    placeholder="Enter final marks..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-white/80 mb-1">
                                    Result Percentage (%)
                                </label>
                                <div className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-emerald-400">
                                    {finalMarks && !isNaN(finalMarks) ? `${Math.round((parseFloat(finalMarks) / maxMarks) * 100)}%` : "0%"}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-white/80 mb-1">
                                Teacher Written Feedback & Notes
                            </label>
                            <textarea
                                rows={4}
                                value={teacherFeedback}
                                onChange={(e) => setTeacherFeedback(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
                                placeholder="Add custom feedback, comments, or grading justification for the student..."
                            />
                        </div>

                        <div className="pt-2 flex items-center justify-end gap-3">
                            <button
                                onClick={() => handleSaveEvaluation(false)}
                                disabled={submitting}
                                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 transition-all"
                            >
                                Save Draft
                            </button>
                            <button
                                onClick={() => handleSaveEvaluation(true)}
                                disabled={submitting}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all"
                            >
                                <Send size={15} /> Save & Publish Results
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
