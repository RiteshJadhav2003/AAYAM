import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Trophy, Crown, Medal, RefreshCw, Terminal, Brain, Code, FileText, Filter } from "lucide-react";
import { getLeaderboard as getAssignmentLeaderboard } from "../../api/assignment";
import { aptitudeApi } from "../../api/aptitude";
import { technicalApi } from "../../api/technical";
import { codingApi } from "../../api/coding";

export default function AssignmentLeaderboardPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Category tabs: 'aptitude' | 'technical' | 'coding' | 'assignments'
    const initialCategory = searchParams.get("category") || "aptitude";
    const initialQuizId = searchParams.get("quizId") || "";

    const [activeCategory, setActiveCategory] = useState(initialCategory);
    const [selectedQuizId, setSelectedQuizId] = useState(initialQuizId);

    const [quizList, setQuizList] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    // Sync tab changes
    const handleTabChange = (cat) => {
        setActiveCategory(cat);
        setSelectedQuizId("");
        setSearchParams({ category: cat });
    };

    const handleQuizFilterChange = (id) => {
        setSelectedQuizId(id);
        if (id) {
            setSearchParams({ category: activeCategory, quizId: id });
        } else {
            setSearchParams({ category: activeCategory });
        }
    };

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeCategory, selectedQuizId]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeCategory === "aptitude") {
                const [qRes, lRes] = await Promise.all([
                    aptitudeApi.getAllQuizzes().catch(() => ({ data: [] })),
                    aptitudeApi.getLeaderboard(selectedQuizId || null).catch(() => ({ data: [] }))
                ]);
                setQuizList(qRes.data || []);
                setLeaderboard(normalizeQuizLeaderboard(lRes.data || []));
            } else if (activeCategory === "technical") {
                const [qRes, lRes] = await Promise.all([
                    technicalApi.getAllQuizzes().catch(() => ({ data: [] })),
                    technicalApi.getLeaderboard(selectedQuizId || null).catch(() => ({ data: [] }))
                ]);
                setQuizList(qRes.data || []);
                setLeaderboard(normalizeQuizLeaderboard(lRes.data || []));
            } else if (activeCategory === "coding") {
                const [qRes, lRes] = await Promise.all([
                    codingApi.getAllContests().catch(() => ({ data: [] })),
                    codingApi.getLeaderboard(selectedQuizId || null).catch(() => ({ data: [] }))
                ]);
                setQuizList(qRes.data || []);
                setLeaderboard(normalizeQuizLeaderboard(lRes.data || []));
            } else if (activeCategory === "assignments") {
                setQuizList([]);
                const res = await getAssignmentLeaderboard().catch(() => ({ data: [] }));
                setLeaderboard(normalizeAssignmentLeaderboard(res.data || []));
            }
        } catch (err) {
            console.error("Failed to load leaderboard:", err);
            setLeaderboard([]);
        } finally {
            setLoading(false);
        }
    };

    const normalizeQuizLeaderboard = (data) => {
        return data.map((item) => ({
            id: item.userId,
            studentName: item.userName || `Candidate #${item.userId}`,
            studentEmail: item.userEmail || "",
            rank: item.rank,
            percentage: item.bestScorePercentage != null ? Math.round(item.bestScorePercentage * 10) / 10 : 0,
            scoreDetail: `${item.correctCount != null ? item.correctCount : 0} / ${item.totalQuestions != null ? item.totalQuestions : 0}`,
            attempts: item.testsAttempted || 1,
            category: item.category || activeCategory,
            lastSubmittedAt: item.lastSubmittedAt
        }));
    };

    const normalizeAssignmentLeaderboard = (data) => {
        return data.map((item) => ({
            id: item.studentId,
            studentName: item.studentName || `Student #${item.studentId}`,
            studentEmail: item.studentEmail || "",
            rank: item.rank,
            percentage: item.percentage != null ? Math.round(item.percentage * 10) / 10 : 0,
            scoreDetail: `${item.totalMarks} / ${item.totalMaxMarks} pts`,
            attempts: item.assignmentsEvaluated || 1,
            category: "Assignment",
            lastSubmittedAt: null
        }));
    };

    const getRankIcon = (rank) => {
        if (rank === 1) return <Crown className="text-amber-400 fill-amber-400" size={20} />;
        if (rank === 2) return <Medal className="text-slate-300 fill-slate-300" size={18} />;
        if (rank === 3) return <Medal className="text-amber-600 fill-amber-600" size={18} />;
        return <span className="text-xs font-bold text-white/50">#{rank}</span>;
    };

    const categories = [
        { id: "aptitude", label: "Aptitude Quizzes", icon: Brain, color: "text-cyan-400" },
        { id: "technical", label: "Technical Quizzes", icon: Terminal, color: "text-blue-400" },
        { id: "coding", label: "Coding Contests", icon: Code, color: "text-emerald-400" },
        { id: "assignments", label: "Assignments", icon: FileText, color: "text-amber-400" },
    ];

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-6xl mx-auto space-y-8">
            {/* Top Navigation Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display flex items-center gap-3">
                        <Trophy className="text-amber-400" size={32} /> Assessment & Assignment Leaderboards
                    </h1>
                    <p className="text-white/50 text-sm mt-1">
                        Rankings automatically calculated from candidate performance. Multiple attempts are deduplicated to show each user's best score.
                    </p>
                </div>

                <button
                    onClick={loadData}
                    className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all self-start md:self-auto flex items-center gap-2 text-xs font-medium"
                >
                    <RefreshCw size={15} /> Refresh Rankings
                </button>
            </div>

            {/* Category Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
                {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = activeCategory === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => handleTabChange(cat.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                                isActive
                                    ? "bg-violet-600 text-white shadow-glow"
                                    : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5"
                            }`}
                        >
                            <Icon size={15} className={isActive ? "text-white" : cat.color} />
                            {cat.label}
                        </button>
                    );
                })}
            </div>

            {/* Quiz / Contest Selection Filter Dropdown */}
            {quizList.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs text-white/60">
                        <Filter size={14} className="text-violet-400" />
                        <span className="font-medium">Filter by Specific Quiz / Contest:</span>
                    </div>

                    <select
                        value={selectedQuizId}
                        onChange={(e) => handleQuizFilterChange(e.target.value)}
                        className="bg-[#120F1D] border border-white/15 text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-violet-500 transition-colors w-full sm:w-auto min-w-[240px]"
                    >
                        <option value="">All {categories.find((c) => c.id === activeCategory)?.label}</option>
                        {quizList.map((q) => (
                            <option key={q.id} value={q.id}>
                                {q.title}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Top 3 Podium Cards */}
            {!loading && leaderboard.length >= 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 items-end">
                    {/* Rank 2 */}
                    <div className="bg-white/[0.02] border border-slate-500/30 rounded-2xl p-6 text-center shadow-xl order-2 md:order-1 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-slate-400 to-slate-200" />
                        <Medal size={28} className="mx-auto text-slate-300 mb-2" />
                        <div className="text-xs font-bold text-slate-300 uppercase tracking-widest">2nd Place</div>
                        <div className="text-lg font-bold text-white mt-2 truncate">{leaderboard[1].studentName}</div>
                        <div className="text-2xl font-black text-slate-300 mt-1">{leaderboard[1].percentage}%</div>
                        <div className="text-[11px] text-white/40 mt-1">{leaderboard[1].scoreDetail}</div>
                        <div className="text-[10px] text-white/30 mt-1">{leaderboard[1].attempts} attempt(s)</div>
                    </div>

                    {/* Rank 1 */}
                    <div className="bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/40 rounded-2xl p-8 text-center shadow-2xl order-1 md:order-2 relative overflow-hidden transform md:-translate-y-2">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
                        <Crown size={36} className="mx-auto text-amber-400 mb-2 animate-bounce" />
                        <div className="text-xs font-bold text-amber-400 uppercase tracking-widest">1st Champion</div>
                        <div className="text-xl font-bold text-white mt-2 truncate">{leaderboard[0].studentName}</div>
                        <div className="text-3xl font-black text-amber-300 mt-1">{leaderboard[0].percentage}%</div>
                        <div className="text-xs text-white/50 mt-1">{leaderboard[0].scoreDetail}</div>
                        <div className="text-[10px] text-white/40 mt-1">{leaderboard[0].attempts} attempt(s)</div>
                    </div>

                    {/* Rank 3 */}
                    <div className="bg-white/[0.02] border border-amber-700/30 rounded-2xl p-6 text-center shadow-xl order-3 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-700 to-amber-500" />
                        <Medal size={28} className="mx-auto text-amber-600 mb-2" />
                        <div className="text-xs font-bold text-amber-600 uppercase tracking-widest">3rd Place</div>
                        <div className="text-lg font-bold text-white mt-2 truncate">{leaderboard[2].studentName}</div>
                        <div className="text-2xl font-black text-amber-600 mt-1">{leaderboard[2].percentage}%</div>
                        <div className="text-[11px] text-white/40 mt-1">{leaderboard[2].scoreDetail}</div>
                        <div className="text-[10px] text-white/30 mt-1">{leaderboard[2].attempts} attempt(s)</div>
                    </div>
                </div>
            )}

            {/* Leaderboard Table */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading leaderboard rankings...</div>
            ) : leaderboard.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <Trophy size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">No Leaderboard Submissions Yet</h3>
                    <p className="text-xs text-white/40 mt-1">Submitted assessments and evaluated attempts will automatically appear here.</p>
                </div>
            ) : (
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-white/5 text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
                            <tr>
                                <th className="py-4 px-6 text-center w-16">Rank</th>
                                <th className="py-4 px-6">Candidate Name</th>
                                <th className="py-4 px-6">Attempts</th>
                                <th className="py-4 px-6">Score / Marks</th>
                                <th className="py-4 px-6 text-right">Best Score %</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {leaderboard.map((item) => (
                                <tr key={`${item.id}-${item.rank}`} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="py-4 px-6 text-center font-bold">
                                        <div className="flex items-center justify-center">
                                            {getRankIcon(item.rank)}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="font-bold text-white text-sm">{item.studentName}</div>
                                        {item.studentEmail && (
                                            <div className="text-white/40 text-[11px]">{item.studentEmail}</div>
                                        )}
                                    </td>
                                    <td className="py-4 px-6 text-white/70">
                                        {item.attempts} attempt{item.attempts > 1 ? "s" : ""}
                                    </td>
                                    <td className="py-4 px-6 font-semibold text-violet-300">
                                        {item.scoreDetail}
                                    </td>
                                    <td className="py-4 px-6 text-right font-black text-sm text-emerald-400">
                                        {item.percentage}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
