import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    BarChart2, ArrowLeft, Users, FileText, CheckCircle, Clock, Award,
    TrendingUp, AlertTriangle, PieChart
} from "lucide-react";
import { getAdminReports } from "../../api/assignment";

export default function AdminAssignmentReports() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReports();
    }, []);

    const loadReports = async () => {
        setLoading(true);
        try {
            const res = await getAdminReports();
            setReport(res.data);
        } catch (err) {
            console.error("Failed to load reports:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 flex items-center justify-center">
                <div className="text-white/50 text-sm">Loading analytics & report data...</div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-4xl mx-auto">
                <div className="text-rose-400 text-sm">Failed to load reports.</div>
            </div>
        );
    }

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
                    <h1 className="text-3xl font-bold tracking-tight font-display">Assignment Analytics & Reports</h1>
                    <p className="text-white/50 text-sm mt-1">
                        High-level summary of total assignments, submission metrics, average performance, and missed deadlines.
                    </p>
                </div>
            </div>

            {/* Top Metric Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-white/40 text-xs font-medium">Total Assignments</span>
                        <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400">
                            <FileText size={18} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white mt-3 font-display">{report.totalAssignments}</div>
                    <div className="text-[11px] text-white/40 mt-1">Created in system</div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-white/40 text-xs font-medium">Total Submissions</span>
                        <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                            <Users size={18} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white mt-3 font-display">{report.totalSubmitted}</div>
                    <div className="text-[11px] text-white/40 mt-1">Across {report.totalStudentsSubmitted} candidates</div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-white/40 text-xs font-medium">Pending Evaluation</span>
                        <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                            <Clock size={18} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-amber-300 mt-3 font-display">{report.pendingEvaluation}</div>
                    <div className="text-[11px] text-white/40 mt-1">Awaiting teacher review</div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-white/40 text-xs font-medium">Average Score</span>
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                            <Award size={18} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-emerald-400 mt-3 font-display">{report.averageScore} pts</div>
                    <div className="text-[11px] text-white/40 mt-1">High: {report.highestScore} • Low: {report.lowestScore}</div>
                </div>
            </div>

            {/* Assignment Breakdown Table */}
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
                    <PieChart size={18} className="text-violet-400" /> Assignment-Wise Statistics
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-white/5 text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
                            <tr>
                                <th className="py-3 px-4">Title</th>
                                <th className="py-3 px-4">Subject</th>
                                <th className="py-3 px-4">Max Marks</th>
                                <th className="py-3 px-4">Total Submitted</th>
                                <th className="py-3 px-4">Evaluated Count</th>
                                <th className="py-3 px-4 text-right">Average Marks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {report.assignmentStats?.map((stat) => (
                                <tr key={stat.assignmentId} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="py-3.5 px-4 font-semibold text-white">{stat.title}</td>
                                    <td className="py-3.5 px-4 text-white/60">{stat.subject || "General"}</td>
                                    <td className="py-3.5 px-4 text-violet-300 font-bold">{stat.maxMarks} pts</td>
                                    <td className="py-3.5 px-4 text-white/80">{stat.totalSubmissions}</td>
                                    <td className="py-3.5 px-4 text-emerald-400 font-medium">{stat.evaluatedCount}</td>
                                    <td className="py-3.5 px-4 text-right font-bold text-white">{stat.averageMarks} pts</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
