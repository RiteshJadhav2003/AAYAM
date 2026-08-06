import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FileText, Clock, Search, ArrowRight, Award, CheckCircle, AlertTriangle,
    History, Trophy, ArrowLeft
} from "lucide-react";
import { getStudentAssignments } from "../../api/assignment";
import NotificationBell from "../../components/NotificationBell";

export default function StudentAssignmentList() {
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("");
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        loadAssignments();
    }, [searchQuery, subjectFilter]);

    const loadAssignments = async () => {
        setLoading(true);
        try {
            const params = {};
            if (searchQuery) params.search = searchQuery;
            if (subjectFilter) params.subject = subjectFilter;

            const res = await getStudentAssignments(params);
            setAssignments(res.data || []);
        } catch (err) {
            console.error("Failed to load student assignments:", err);
        } finally {
            setLoading(false);
        }
    };

    const getRemainingTimeStr = (deadlineStr) => {
        if (!deadlineStr) return { expired: false, str: "No deadline" };
        const deadline = new Date(deadlineStr).getTime();
        const diff = deadline - now;

        if (diff <= 0) return { expired: true, str: "Deadline Expired" };

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        if (days > 0) return { expired: false, str: `${days}d ${hours}h ${minutes}m left` };
        return { expired: false, str: `${hours}h ${minutes}m ${seconds}s left` };
    };

    const getStatusBadge = (status, isExpired) => {
        if (isExpired && status !== "SUBMITTED" && status !== "EVALUATED" && status !== "PENDING_EVALUATION") {
            return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">Missed Deadline</span>;
        }

        switch (status) {
            case "EVALUATED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Result Released</span>;
            case "PENDING_EVALUATION":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">Pending Review</span>;
            case "SUBMITTED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">Submitted</span>;
            case "UPLOADED":
            case "IN_PROGRESS":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">File Uploaded</span>;
            default:
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white/5 text-white/50 border border-white/10">Not Started</span>;
        }
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display">Assignment Hub</h1>
                    <p className="text-white/50 text-sm mt-1">
                        View active assignments, monitor submission deadlines, and submit your work.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <NotificationBell />
                    <Link
                        to="/student/assignments/history"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold transition-all"
                    >
                        <History size={15} /> Submission History
                    </Link>
                    <Link
                        to="/admin/assignments/leaderboard"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all"
                    >
                        <Trophy size={15} /> Leaderboard
                    </Link>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3.5 top-3 text-white/40" size={16} />
                    <input
                        type="text"
                        placeholder="Search assignments..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
                    />
                </div>

                <input
                    type="text"
                    placeholder="Filter by subject..."
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="w-full md:w-auto bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
                />
            </div>

            {/* Assignments Grid */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading available assignments...</div>
            ) : assignments.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <FileText size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">No Active Assignments</h3>
                    <p className="text-xs text-white/40 mt-1">Check back later for newly published assignments.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assignments.map((ass) => {
                        const countdown = getRemainingTimeStr(ass.deadline);
                        const status = ass.studentSubmissionStatus || "NOT_STARTED";

                        return (
                            <div
                                key={ass.assignmentId}
                                className="bg-white/[0.02] border border-white/10 hover:border-violet-500/40 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 shadow-xl group"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-400 border border-violet-500/20">
                                            {ass.subject || "General"}
                                        </span>
                                        {getStatusBadge(status, countdown.expired)}
                                    </div>

                                    <h3 className="text-lg font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                                        {ass.title}
                                    </h3>

                                    <p className="text-xs text-white/50 mt-2 line-clamp-2 leading-relaxed">
                                        {ass.description || "No summary details provided."}
                                    </p>

                                    <div className="mt-4 pt-4 border-t border-white/5 space-y-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-white/40">Max Score:</span>
                                            <span className="font-semibold text-white">{ass.maxMarks} pts</span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-white/40 flex items-center gap-1">
                                                <Clock size={13} /> Time Remaining:
                                            </span>
                                            <span className={`font-mono font-semibold text-xs ${countdown.expired ? "text-rose-400" : "text-amber-300 font-bold"}`}>
                                                {countdown.str}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/5">
                                    <button
                                        onClick={() => navigate(`/student/assignments/${ass.assignmentId}`)}
                                        className="w-full flex items-center justify-center gap-2 text-xs font-semibold py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-all shadow-md"
                                    >
                                        {status === "EVALUATED" ? "View Evaluated Result" : status === "SUBMITTED" ? "View Submitted Work" : "Open Assignment"} <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
