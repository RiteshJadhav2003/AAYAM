// Filename: src/pages/admin/TechnicalUserTracker.jsx
import { useEffect, useState, useContext } from "react";
import { Link, useNavigate, UNSAFE_NavigationContext, MemoryRouter } from "react-router-dom";
import { technicalApi } from "../../api/technical";
import { Users, ArrowLeft, Loader2, UserCheck, ChevronRight } from "lucide-react";

function TechnicalUserTrackerContent() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await technicalApi.getGlobalUsers();
                setUsers(res.data);
            } catch (err) {
                console.error("Error pulling active profiles:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center">
                <Loader2 className="animate-spin text-cyan-500" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-4xl mx-auto space-y-6">
            <Link to="/admin/technical-quizzes" className="flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
                <ArrowLeft size={12} /> Return to Dashboard
            </Link>

            <h1 className="text-2xl font-bold flex items-center gap-2 font-display tracking-tight">
                <Users className="text-cyan-400" size={24} /> Platform Candidates
            </h1>

            {users.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No profiles found with active technical test rows.</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {users.map(u => (
                        <div
                            key={u.id}
                            onClick={() => navigate(`/admin/technical/tracking/${u.id}`)}
                            className="p-4 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] rounded-xl flex items-center justify-between cursor-pointer group transition-all"
                        >
                            <div className="flex items-center gap-3">
                                <UserCheck size={16} className="text-cyan-400" />
                                <div>
                                    <h3 className="text-sm font-medium text-white group-hover:text-cyan-400 transition-colors">{u.name}</h3>
                                    <p className="text-xs text-white/40">{u.email}</p>
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-white/20 group-hover:text-white/60 transition-all transform group-hover:translate-x-0.5" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function TechnicalUserTracker(props) {
    const hasRouter = useContext(UNSAFE_NavigationContext || null) !== null;
    return !hasRouter ? <MemoryRouter><TechnicalUserTrackerContent {...props} /></MemoryRouter> : <TechnicalUserTrackerContent {...props} />;
}