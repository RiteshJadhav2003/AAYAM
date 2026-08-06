import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { History, ArrowLeft, Download, FileText, Sparkles, Award, RefreshCw } from "lucide-react";
import { getStudentHistory, getDownloadFileUrl } from "../../api/assignment";

export default function StudentAssignmentHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        setLoading(true);
        try {
            const res = await getStudentHistory();
            setHistory(res.data || []);
        } catch (err) {
            console.error("Failed to load history:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/student/assignments"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Assignment Hub
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display flex items-center gap-3">
                        <History size={28} className="text-violet-400" /> Assignment History
                    </h1>
                    <p className="text-white/50 text-sm mt-1">
                        View your previous assignment attempts, submission status, grades, and teacher feedback.
                    </p>
                </div>

                <button
                    onClick={loadHistory}
                    className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all self-start md:self-auto"
                >
                    <RefreshCw size={15} />
                </button>
            </div>

            {/* History Table */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading submission history...</div>
            ) : history.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <FileText size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">No History Found</h3>
                    <p className="text-xs text-white/40 mt-1">You haven't uploaded or submitted any assignments yet.</p>
                </div>
            ) : (
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-white/5 text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
                                <tr>
                                    <th className="py-4 px-6">Assignment</th>
                                    <th className="py-4 px-6">Submitted File</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6">Submission Date</th>
                                    <th className="py-4 px-6 text-right">Result & Feedback</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {history.map((item) => (
                                    <tr key={item.submissionId} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="font-bold text-white text-sm">{item.assignmentTitle}</div>
                                            <div className="text-white/40 text-[11px]">Max: {item.maxMarks} pts</div>
                                        </td>

                                        <td className="py-4 px-6">
                                            {item.uploadedFileName ? (
                                                <div className="flex items-center gap-2">
                                                    <a
                                                        href={getDownloadFileUrl(item.storedFileName)}
                                                        download
                                                        className="font-medium text-violet-400 hover:underline flex items-center gap-1"
                                                    >
                                                        <FileText size={14} /> {item.uploadedFileName}
                                                    </a>
                                                    <span className="text-[10px] text-white/30">
                                                        ({Math.round((item.fileSizeBytes || 0) / 1024)} KB)
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-white/30 italic">No file uploaded</span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 font-semibold text-white/80">
                                            {item.submissionStatus}
                                        </td>

                                        <td className="py-4 px-6 text-white/60">
                                            {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "Not finalized"}
                                        </td>

                                        <td className="py-4 px-6 text-right">
                                            {item.evaluation ? (
                                                <div>
                                                    <div className="font-bold text-emerald-400 text-sm">
                                                        {item.evaluation.finalMarks} / {item.maxMarks} ({Math.round(item.evaluation.percentage || 0)}%)
                                                    </div>
                                                    {item.evaluation.teacherFeedback && (
                                                        <div className="text-[11px] text-white/50 truncate max-w-xs ml-auto">
                                                            "{item.evaluation.teacherFeedback}"
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-white/30 text-[11px] italic">Evaluation pending</span>
                                            )}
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
