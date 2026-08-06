import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
    FileText, Download, CheckCircle, Clock, Sparkles, Filter, Search,
    ArrowLeft, User, Award, ExternalLink, RefreshCw
} from "lucide-react";
import { getAdminSubmissions, triggerAiEvaluation, getDownloadFileUrl } from "../../api/assignment";

export default function AdminAssignmentSubmissions() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const assignmentIdParam = searchParams.get("assignmentId");

    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");

    useEffect(() => {
        loadSubmissions();
    }, [assignmentIdParam, statusFilter]);

    const loadSubmissions = async () => {
        setLoading(true);
        try {
            const params = {};
            if (assignmentIdParam) params.assignmentId = assignmentIdParam;
            if (statusFilter) params.status = statusFilter;

            const res = await getAdminSubmissions(params);
            setSubmissions(res.data || []);
        } catch (err) {
            console.error("Failed to fetch submissions:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleRunAiEvaluation = async (submissionId) => {
        try {
            await triggerAiEvaluation(submissionId);
            alert("AI evaluation completed successfully!");
            loadSubmissions();
        } catch (err) {
            alert("Failed to run AI evaluation: " + (err.response?.data?.message || err.message));
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "EVALUATED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Evaluated</span>;
            case "PENDING_EVALUATION":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">Pending Teacher Review</span>;
            case "AI_EVALUATION_IN_PROGRESS":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 animate-pulse">AI Evaluating...</span>;
            case "SUBMITTED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">Submitted</span>;
            case "LATE_SUBMISSION":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20">Late Submission</span>;
            case "MISSED_DEADLINE":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">Missed Deadline</span>;
            default:
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white/5 text-white/50 border border-white/10">{status || "In Progress"}</span>;
        }
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/admin/assignments"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Assignments
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display">Student Submissions Portal</h1>
                    <p className="text-white/50 text-sm mt-1">
                        Review uploaded work, inspect Gemini AI evaluation scores, and release final results.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-[#120F23] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                        <option value="">All Submission Statuses</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="PENDING_EVALUATION">Pending Evaluation</option>
                        <option value="EVALUATED">Evaluated</option>
                        <option value="LATE_SUBMISSION">Late Submission</option>
                        <option value="MISSED_DEADLINE">Missed Deadline</option>
                    </select>

                    <button
                        onClick={loadSubmissions}
                        className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>
            </div>

            {/* Submissions List */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading student submissions...</div>
            ) : submissions.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <FileText size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">No Submissions Found</h3>
                    <p className="text-xs text-white/40 mt-1">Submissions submitted by students will appear here.</p>
                </div>
            ) : (
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-white/5 text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
                                <tr>
                                    <th className="py-4 px-6">Student Info</th>
                                    <th className="py-4 px-6">Assignment</th>
                                    <th className="py-4 px-6">Submitted File</th>
                                    <th className="py-4 px-6">Submission Status</th>
                                    <th className="py-4 px-6">AI Evaluation</th>
                                    <th className="py-4 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {submissions.map((sub) => (
                                    <tr key={sub.submissionId} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-violet-600/20 text-violet-300 flex items-center justify-center font-bold text-xs">
                                                    {sub.studentName ? sub.studentName.charAt(0).toUpperCase() : "S"}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-white">{sub.studentName || "Candidate"}</div>
                                                    <div className="text-white/40 text-[11px]">{sub.studentEmail || `ID: #${sub.studentId}`}</div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-4 px-6">
                                            <div className="font-semibold text-white/90 line-clamp-1">{sub.assignmentTitle}</div>
                                            <div className="text-white/40 text-[11px]">Max: {sub.maxMarks} pts</div>
                                        </td>

                                        <td className="py-4 px-6">
                                            {sub.uploadedFileName ? (
                                                <div className="flex items-center gap-2">
                                                    <a
                                                        href={getDownloadFileUrl(sub.storedFileName)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-medium text-violet-400 hover:underline flex items-center gap-1 line-clamp-1"
                                                    >
                                                        <FileText size={14} /> {sub.uploadedFileName}
                                                    </a>
                                                    <span className="text-[10px] text-white/30">
                                                        ({Math.round((sub.fileSizeBytes || 0) / 1024)} KB)
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-white/30 italic">No file</span>
                                            )}
                                            <div className="text-[10px] text-white/40 mt-0.5">
                                                {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "Not submitted"}
                                            </div>
                                        </td>

                                        <td className="py-4 px-6">
                                            {getStatusBadge(sub.submissionStatus)}
                                        </td>

                                        <td className="py-4 px-6">
                                            {sub.evaluation ? (
                                                <div>
                                                    <div className="font-bold text-emerald-400 text-sm">
                                                        {sub.evaluation.finalMarks} / {sub.maxMarks} ({Math.round(sub.evaluation.percentage || 0)}%)
                                                    </div>
                                                    <div className="text-[10px] text-white/40 flex items-center gap-1">
                                                        <Sparkles size={11} className="text-amber-400" /> AI: {sub.evaluation.aiMarks} pts
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-white/30 text-[11px] italic">Not Evaluated</span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {sub.storedFileName && (
                                                    <a
                                                        href={getDownloadFileUrl(sub.storedFileName)}
                                                        download
                                                        className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/70 hover:text-white transition-all"
                                                        title="Download File"
                                                    >
                                                        <Download size={14} />
                                                    </a>
                                                )}

                                                <button
                                                    onClick={() => handleRunAiEvaluation(sub.submissionId)}
                                                    className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 rounded-xl border border-purple-500/20 transition-all"
                                                    title="Trigger Gemini AI Evaluation"
                                                >
                                                    <Sparkles size={14} />
                                                </button>

                                                <button
                                                    onClick={() => navigate(`/admin/assignments/evaluations/${sub.submissionId}`)}
                                                    className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold text-xs transition-all shadow-md"
                                                >
                                                    Review & Grade
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
