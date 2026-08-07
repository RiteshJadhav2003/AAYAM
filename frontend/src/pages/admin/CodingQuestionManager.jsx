import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { Plus, Trash2, Edit3, ArrowLeft, Loader2, AlertCircle, Code, CheckCircle } from "lucide-react";

export default function CodingQuestionManager() {
    const { contestId } = useParams();
    const [contest, setContest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    const [isOpen, setIsOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        title: "",
        problemStatement: "",
        sampleInput: "",
        sampleOutput: "",
        constraints: "",
        difficulty: "Medium",
        marks: 10
    });

    useEffect(() => {
        fetchContestAndQuestions();
    }, [contestId]);

    const fetchContestAndQuestions = async () => {
        try {
            setLoading(true);
            setApiError("");
            const [contestRes, questionsRes] = await Promise.all([
                codingApi.getContestById(contestId),
                codingApi.getQuestionsByContestId(contestId)
            ]);
            setContest(contestRes.data);
            setQuestions(questionsRes.data || []);
        } catch (err) {
            setApiError("Failed to fetch coding contest details and question list.");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreate = () => {
        if (questions.length >= 5) {
            alert("Maximum limit of 5 questions per coding contest reached.");
            return;
        }
        setIsEditMode(false);
        setEditingQuestionId(null);
        setApiError("");
        setForm({
            title: `Problem ${questions.length + 1}`,
            problemStatement: "",
            sampleInput: "",
            sampleOutput: "",
            constraints: "",
            difficulty: "Medium",
            marks: 10
        });
        setIsOpen(true);
    };

    const handleOpenEdit = (q) => {
        setIsEditMode(true);
        setEditingQuestionId(q.id);
        setApiError("");
        setForm({
            title: q.title || "",
            problemStatement: q.problemStatement || "",
            sampleInput: q.sampleInput || "",
            sampleOutput: q.sampleOutput || "",
            constraints: q.constraints || "",
            difficulty: q.difficulty || "Medium",
            marks: q.marks || 10
        });
        setIsOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError("");
        setSubmitting(true);

        const payload = {
            contestId: parseInt(contestId, 10),
            title: form.title?.trim() || "",
            problemStatement: form.problemStatement?.trim() || "",
            sampleInput: form.sampleInput?.trim() || "",
            sampleOutput: form.sampleOutput?.trim() || "",
            constraints: form.constraints?.trim() || "",
            difficulty: form.difficulty || "Medium",
            marks: parseInt(form.marks, 10) || 10
        };

        try {
            if (isEditMode) {
                await codingApi.updateQuestion(editingQuestionId, payload);
            } else {
                await codingApi.addQuestion(payload);
            }
            setIsOpen(false);
            fetchContestAndQuestions();
        } catch (err) {
            setApiError(err.response?.data?.message || "Failed to save coding question.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this question?")) return;
        try {
            await codingApi.deleteQuestion(id);
            fetchContestAndQuestions();
        } catch (err) {
            alert("Failed to delete question.");
        }
    };

    return (
        <div className="min-h-screen bg-[#07050A] text-white p-8 max-w-6xl mx-auto font-sans selection:bg-emerald-500/30">
            {/* Upper Nav & Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                <div>
                    <Link to="/admin/coding-quizzes" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors mb-2">
                        <ArrowLeft size={13} /> Back to Coding Contests
                    </Link>
                    <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
                        <Code className="text-emerald-400" size={24} />
                        {contest ? contest.title : "Coding Question Setup"}
                    </h1>
                    {contest && (
                        <p className="text-xs text-white/40 mt-1">
                            Duration: {contest.durationInMinutes} mins • Question Limit: {questions.length}/5 max questions
                        </p>
                    )}
                </div>

                <button
                    onClick={handleOpenCreate}
                    disabled={questions.length >= 5}
                    className={`flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all ${
                        questions.length >= 5
                            ? "bg-white/5 text-white/30 border border-white/10 cursor-not-allowed"
                            : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
                    }`}
                >
                    <Plus size={15} /> Add Problem ({questions.length}/5)
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-24">
                    <Loader2 className="animate-spin text-emerald-400" size={32} />
                </div>
            ) : questions.length === 0 ? (
                <div className="border border-dashed border-white/10 rounded-2xl bg-[#090710]/40 py-20 px-6 text-center">
                    <Code className="mx-auto text-emerald-400/40 mb-3" size={36} />
                    <p className="text-white/40 text-sm mb-4">No coding questions added for this contest yet.</p>
                    <button
                        onClick={handleOpenCreate}
                        className="inline-flex items-center gap-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl"
                    >
                        <Plus size={14} /> Add Problem 1
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {questions.map((q, idx) => (
                        <div key={q.id} className="bg-[#0D0B14] border border-white/5 hover:border-emerald-500/30 rounded-2xl p-6 transition-all">
                            <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-sm">
                                        Q{idx + 1}
                                    </span>
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{q.title}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                                                {q.difficulty || "Medium"}
                                            </span>
                                            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/10 font-semibold">
                                                {q.marks || 10} Marks
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleOpenEdit(q)}
                                        className="p-2 text-white/50 hover:text-amber-400 border border-white/5 rounded-lg bg-white/[0.02]"
                                    >
                                        <Edit3 size={14} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(q.id)}
                                        className="p-2 text-white/50 hover:text-rose-400 border border-white/5 rounded-lg bg-white/[0.02]"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 text-xs">
                                <div>
                                    <span className="text-white/40 font-semibold block mb-1 uppercase tracking-wider text-[10px]">Problem Statement</span>
                                    <p className="text-white/80 whitespace-pre-line bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                        {q.problemStatement}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {q.sampleInput && (
                                        <div>
                                            <span className="text-white/40 font-semibold block mb-1 uppercase tracking-wider text-[10px]">Sample Input</span>
                                            <pre className="bg-[#050408] text-emerald-300 p-2.5 rounded-lg border border-white/5 font-mono text-[11px] overflow-x-auto">
                                                {q.sampleInput}
                                            </pre>
                                        </div>
                                    )}
                                    {q.sampleOutput && (
                                        <div>
                                            <span className="text-white/40 font-semibold block mb-1 uppercase tracking-wider text-[10px]">Sample Output</span>
                                            <pre className="bg-[#050408] text-emerald-300 p-2.5 rounded-lg border border-white/5 font-mono text-[11px] overflow-x-auto">
                                                {q.sampleOutput}
                                            </pre>
                                        </div>
                                    )}
                                </div>

                                {q.constraints && (
                                    <div>
                                        <span className="text-white/40 font-semibold block mb-1 uppercase tracking-wider text-[10px]">Constraints</span>
                                        <p className="text-white/60 font-mono text-[11px] bg-white/[0.01] p-2 rounded-lg border border-white/5">
                                            {q.constraints}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Create / Edit Question */}
            {isOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-[#0D0B14] border border-white/10 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                            <Code className="text-emerald-400" size={20} />
                            {isEditMode ? "Edit Coding Problem" : "Add New Coding Problem"}
                        </h3>

                        {apiError && (
                            <div className="mb-4 flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg">
                                <AlertCircle size={14} className="shrink-0" />
                                <p>{apiError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2">
                                    <label className="text-white/50 block mb-1">Problem Title *</label>
                                    <input
                                        type="text" required placeholder="e.g. Reverse Linked List / Two Sum"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none"
                                        value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-white/50 block mb-1">Difficulty *</label>
                                    <select
                                        className="w-full bg-[#141022] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none"
                                        value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}
                                    >
                                        <option value="Easy">Easy</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Hard">Hard</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-white/50 block mb-1">Problem Description & Specifications *</label>
                                <textarea
                                    required rows={5} placeholder="Describe the task, input formats, expected logic, and edge cases..."
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none resize-none font-mono"
                                    value={form.problemStatement} onChange={e => setForm({ ...form, problemStatement: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-white/50 block mb-1">Sample Input</label>
                                    <textarea
                                        rows={3} placeholder="nums = [2, 7, 11, 15], target = 9"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none font-mono resize-none"
                                        value={form.sampleInput} onChange={e => setForm({ ...form, sampleInput: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-white/50 block mb-1">Sample Output</label>
                                    <textarea
                                        rows={3} placeholder="[0, 1]"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none font-mono resize-none"
                                        value={form.sampleOutput} onChange={e => setForm({ ...form, sampleOutput: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-white/50 block mb-1">Constraints</label>
                                <input
                                    type="text" placeholder="e.g. 1 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none font-mono"
                                    value={form.constraints} onChange={e => setForm({ ...form, constraints: e.target.value })}
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/5 mt-6">
                                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-white/60 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" disabled={submitting} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-1.5">{submitting && <Loader2 size={12} className="animate-spin" />}{isEditMode ? "Update Problem" : "Add Problem"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
