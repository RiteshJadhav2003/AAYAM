import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Award, ArrowLeft, Trophy, Crown, Medal, User, RefreshCw } from "lucide-react";
import { getLeaderboard } from "../../api/assignment";

export default function AssignmentLeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        setLoading(true);
        try {
            const res = await getLeaderboard();
            setLeaderboard(res.data || []);
        } catch (err) {
            console.error("Failed to load leaderboard:", err);
        } finally {
            setLoading(false);
        }
    };

    const getRankIcon = (rank) => {
        if (rank === 1) return <Crown className="text-amber-400 fill-amber-400" size={20} />;
        if (rank === 2) return <Medal className="text-slate-300 fill-slate-300" size={18} />;
        if (rank === 3) return <Medal className="text-amber-600 fill-amber-600" size={18} />;
        return <span className="text-xs font-bold text-white/50">#{rank}</span>;
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display flex items-center gap-3">
                        <Trophy className="text-amber-400" size={32} /> Assignment Leaderboard
                    </h1>
                    <p className="text-white/50 text-sm mt-1">
                        Rankings automatically calculated from evaluated and released student assignments.
                    </p>
                </div>

                <button
                    onClick={loadLeaderboard}
                    className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all self-start md:self-auto"
                >
                    <RefreshCw size={15} />
                </button>
            </div>

            {/* Top 3 Podium Cards */}
            {leaderboard.length >= 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 items-end">
                    {/* Rank 2 */}
                    <div className="bg-white/[0.02] border border-slate-500/30 rounded-2xl p-6 text-center shadow-xl order-2 md:order-1 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-slate-400 to-slate-200" />
                        <Medal size={28} className="mx-auto text-slate-300 mb-2" />
                        <div className="text-xs font-bold text-slate-300 uppercase tracking-widest">2nd Place</div>
                        <div className="text-lg font-bold text-white mt-2 truncate">{leaderboard[1].studentName}</div>
                        <div className="text-2xl font-black text-slate-300 mt-1">{leaderboard[1].percentage}%</div>
                        <div className="text-[11px] text-white/40 mt-1">{leaderboard[1].totalMarks} / {leaderboard[1].totalMaxMarks} pts</div>
                    </div>

                    {/* Rank 1 */}
                    <div className="bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/40 rounded-2xl p-8 text-center shadow-2xl order-1 md:order-2 relative overflow-hidden transform md:-translate-y-2">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
                        <Crown size={36} className="mx-auto text-amber-400 mb-2 animate-bounce" />
                        <div className="text-xs font-bold text-amber-400 uppercase tracking-widest">1st Champion</div>
                        <div className="text-xl font-bold text-white mt-2 truncate">{leaderboard[0].studentName}</div>
                        <div className="text-3xl font-black text-amber-300 mt-1">{leaderboard[0].percentage}%</div>
                        <div className="text-xs text-white/50 mt-1">{leaderboard[0].totalMarks} / {leaderboard[0].totalMaxMarks} pts</div>
                    </div>

                    {/* Rank 3 */}
                    <div className="bg-white/[0.02] border border-amber-700/30 rounded-2xl p-6 text-center shadow-xl order-3 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-700 to-amber-500" />
                        <Medal size={28} className="mx-auto text-amber-600 mb-2" />
                        <div className="text-xs font-bold text-amber-600 uppercase tracking-widest">3rd Place</div>
                        <div className="text-lg font-bold text-white mt-2 truncate">{leaderboard[2].studentName}</div>
                        <div className="text-2xl font-black text-amber-600 mt-1">{leaderboard[2].percentage}%</div>
                        <div className="text-[11px] text-white/40 mt-1">{leaderboard[2].totalMarks} / {leaderboard[2].totalMaxMarks} pts</div>
                    </div>
                </div>
            )}

            {/* Leaderboard Table */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading leaderboard rankings...</div>
            ) : leaderboard.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <Trophy size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">Leaderboard Empty</h3>
                    <p className="text-xs text-white/40 mt-1">Evaluated and published assignments will automatically appear here.</p>
                </div>
            ) : (
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-white/5 text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
                            <tr>
                                <th className="py-4 px-6 text-center w-16">Rank</th>
                                <th className="py-4 px-6">Student Name</th>
                                <th className="py-4 px-6">Evaluations</th>
                                <th className="py-4 px-6">Total Score</th>
                                <th className="py-4 px-6 text-right">Overall Percentage</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {leaderboard.map((item) => (
                                <tr key={item.studentId} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="py-4 px-6 text-center font-bold">
                                        <div className="flex items-center justify-center">
                                            {getRankIcon(item.rank)}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="font-bold text-white text-sm">{item.studentName}</div>
                                        <div className="text-white/40 text-[11px]">{item.studentEmail}</div>
                                    </td>
                                    <td className="py-4 px-6 text-white/70">
                                        {item.assignmentsEvaluated} assignment{item.assignmentsEvaluated > 1 ? "s" : ""}
                                    </td>
                                    <td className="py-4 px-6 font-semibold text-violet-300">
                                        {item.totalMarks} / {item.totalMaxMarks} pts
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
