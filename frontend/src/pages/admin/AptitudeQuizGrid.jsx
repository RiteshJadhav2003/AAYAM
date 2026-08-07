import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { aptitudeApi } from "../../api/aptitude";
import { Plus, Trash2, Edit3, HelpCircle, AlertCircle, Loader2, ImageIcon, Users, Brain, Trophy } from "lucide-react";

export default function AptitudeQuizGrid() {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    // Modal & Mode state
    const [isOpen, setIsOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingQuizId, setEditingQuizId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        imageUrl: "",
        durationInMinutes: "30", // Kept as string for smooth input handling
        totalQuestionsAllowed: "5", // Kept as string for smooth input handling
        isActive: true
    });

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            setLoading(true);
            const res = await aptitudeApi.getAllQuizzes();
            setQuizzes(res.data);
        } catch (err) {
            setApiError("Failed to fetch quizzes from server engine.");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreate = () => {
        setIsEditMode(false);
        setEditingQuizId(null);
        setApiError("");
        setForm({
            title: "",
            description: "",
            imageUrl: "",
            durationInMinutes: "30",
            totalQuestionsAllowed: "5",
            isActive: true
        });
        setIsOpen(true);
    };

    const handleOpenEdit = (quiz) => {
        setIsEditMode(true);
        setEditingQuizId(quiz.id);
        setApiError("");
        setForm({
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            imageUrl: quiz.imageUrl || "",
            durationInMinutes: String(quiz.durationInMinutes), // Convert to string for form input stability
            totalQuestionsAllowed: String(quiz.totalQuestionsAllowed), // Convert to string for form input stability
            isActive: quiz.isActive
        });
        setIsOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError("");
        setSubmitting(true);

        const cleanPayload = {
            title: form.title?.trim() || "",
            description: form.description?.trim() || "",
            imageUrl: form.imageUrl?.trim() || "",
            durationInMinutes: parseInt(form.durationInMinutes, 10) || 0, // Casted here cleanly before API hits C# controllers
            totalQuestionsAllowed: parseInt(form.totalQuestionsAllowed, 10) || 0, // Casted here cleanly before API hits C# controllers
            isActive: !!form.isActive,
            questions: []
        };

        try {
            if (isEditMode) {
                const editPayload = { ...cleanPayload, id: editingQuizId };
                await aptitudeApi.updateQuiz(editingQuizId, editPayload);
            } else {
                await aptitudeApi.createQuiz(cleanPayload);
            }
            setIsOpen(false);
            fetchQuizzes();
        } catch (err) {
            console.error("--- FULL ERROR RESPONSE OBJECT ---", err.response);

            if (err.response?.data?.errors) {
                const errorFields = Object.entries(err.response.data.errors)
                    .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
                    .join(' | ');
                setApiError(`Validation Failure -> ${errorFields}`);
            } else {
                setApiError(err.response?.data?.message || "An unexpected validation error occurred.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this quiz engine? All attached questions will be removed.")) return;
        try {
            await aptitudeApi.deleteQuiz(id);
            fetchQuizzes();
        } catch (err) {
            alert("Failed to delete quiz module.");
        }
    };

    return (
        <div className="min-h-screen bg-ink text-white p-8 max-w-6xl mx-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                <div>
                    <Link to="/dashboard" className="text-xs text-violet-400 hover:underline">← Back to Hub</Link>
                    <h2 className="font-display text-2xl font-bold tracking-tight mt-1">Aptitude Management Matrix</h2>
                </div>

                {/* Updated Action Area with Link routing directly to Candidate Performance Profiles */}
                <div className="flex items-center gap-3">
                    <Link
                        to="/admin/assignments/leaderboard?category=aptitude"
                        className="flex items-center gap-2 text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 px-4 py-2.5 rounded-xl transition-all"
                    >
                        <Trophy size={14} className="text-amber-400" /> Leaderboard
                    </Link>

                    <Link
                        to="/admin/aptitude/tracking"
                        className="flex items-center gap-2 text-xs font-semibold bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2.5 rounded-xl transition-all"
                    >
                        <Users size={14} className="text-violet-400" /> Monitor Candidates
                    </Link>

                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center gap-2 text-xs font-semibold bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 px-4 py-2.5 rounded-xl transition-all shadow-glow"
                    >
                        <Plus size={14} /> Create New Quiz
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-violet-500" size={32} /></div>
            ) : quizzes.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No quizzes configured in your database instance yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto border border-white/5 rounded-xl bg-white/[0.01]">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-[11px] tracking-wider uppercase text-white/40 bg-white/[0.02]">
                                <th className="p-4">Quiz Title</th>
                                <th className="p-4">Duration</th>
                                <th className="p-4">Max Questions</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {quizzes.map((q) => (
                                <tr key={q.id} className="hover:bg-white/[0.01] transition-colors">
                                    <td className="p-4 font-medium text-white flex items-center gap-3">
                                        {q.imageUrl ? (
                                            <img
                                                src={q.imageUrl}
                                                alt={q.title}
                                                className="w-10 h-10 rounded-lg object-cover border border-white/10 bg-white/5 shrink-0"
                                                onError={(e) => { e.target.style.display = 'none'; }}
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-lg border border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center text-white/20 shrink-0">
                                                <ImageIcon size={14} />
                                            </div>
                                        )}
                                        <div>
                                            <span className="block font-medium text-white">{q.title}</span>
                                            <span className="block text-xs text-white/40 line-clamp-1 max-w-xs">{q.description}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-white/60">{q.durationInMinutes} mins</td>
                                    <td className="p-4 text-white/60">{q.totalQuestionsAllowed} Allowed</td>
                                    <td className="p-4">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${q.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-white/30 border-white/10'}`}>
                                            {q.isActive ? "Active" : "Disabled"}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right flex items-center justify-end gap-2 mt-1.5">
                                        <Link
                                            to={`/admin/assignments/leaderboard?category=aptitude&quizId=${q.id}`}
                                            className="p-2 text-white/50 hover:text-amber-400 border border-white/5 hover:border-white/10 rounded-lg bg-white/[0.02] transition-colors"
                                            title="View Quiz Leaderboard"
                                        >
                                            <Trophy size={14} />
                                        </Link>
                                        <button
                                            onClick={() => handleOpenEdit(q)}
                                            className="p-2 text-white/50 hover:text-amber-400 border border-white/5 hover:border-white/10 rounded-lg bg-white/[0.02] transition-colors"
                                            title="Edit Quiz Configuration"
                                        >
                                            <Edit3 size={14} />
                                        </button>
                                        <Link
                                            to={`/admin/aptitude-quizzes/${q.id}/questions`}
                                            className="p-2 text-white/50 hover:text-violet-400 border border-white/5 hover:border-white/10 rounded-lg bg-white/[0.02] transition-colors"
                                            title="Manage Questions"
                                        >
                                            <HelpCircle size={14} />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(q.id)}
                                            className="p-2 text-white/50 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 rounded-lg bg-white/[0.02] transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                    <div className="bg-[#0D0B14] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent" />

                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Brain size={18} className="text-violet-400" />
                            {isEditMode ? "Modify Aptitude Quiz" : "Initialize Aptitude Quiz"}
                        </h3>

                        {apiError && (
                            <div className="mb-4 flex items-start gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg">
                                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                                <p>{apiError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                            <div>
                                <label className="text-white/50 block mb-1">Quiz Title *</label>
                                <input
                                    type="text" required placeholder="e.g. Leadership and Growth"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none"
                                    value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-white/50 block mb-1">Description *</label>
                                <textarea
                                    required placeholder="Enter quiz instructions..." rows={3}
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none resize-none"
                                    value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-white/50 block mb-1">Cover Image Source URI</label>
                                <input
                                    type="text" placeholder="https://example.com/matrix-banner.png"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none"
                                    value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-white/50 block mb-1">Duration (Mins) *</label>
                                    <input
                                        type="number" required min={1}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none"
                                        value={form.durationInMinutes} onChange={e => setForm({ ...form, durationInMinutes: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-white/50 block mb-1">Max Questions *</label>
                                    <input
                                        type="number" required min={1}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none"
                                        value={form.totalQuestionsAllowed} onChange={e => setForm({ ...form, totalQuestionsAllowed: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    className="rounded border-white/10 bg-white/[0.03] text-violet-500 focus:ring-violet-500"
                                    checked={form.isActive}
                                    onChange={e => setForm({ ...form, isActive: e.target.checked })}
                                />
                                <label htmlFor="isActive" className="text-white/70 select-none cursor-pointer">Activate this Aptitude Quiz Module</label>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/5 mt-6">
                                <button
                                    type="button" onClick={() => setIsOpen(false)}
                                    className="px-4 py-2 rounded-lg text-white/60 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit" disabled={submitting}
                                    className="bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white px-4 py-2 rounded-lg font-semibold transition-all shadow-glow flex items-center gap-1.5"
                                >
                                    {submitting && <Loader2 size={12} className="animate-spin" />}
                                    {isEditMode ? "Update Quiz" : "Create Quiz"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}