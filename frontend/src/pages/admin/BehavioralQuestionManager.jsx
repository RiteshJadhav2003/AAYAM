<<<<<<< HEAD
import { useEffect, useState } from "react";
=======
﻿import { useEffect, useState } from "react";
>>>>>>> master
import { useParams, Link } from "react-router-dom";
import { behavioralApi } from "../../api/behavioral";
import { Plus, Trash2, Edit3, ArrowLeft, Loader2, AlertCircle, Sparkles } from "lucide-react";

export default function BehavioralQuestionsManager() {
    const { quizId } = useParams();
    const parsedQuizId = parseInt(quizId);

    const [quiz, setQuiz] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    const [isOpen, setIsOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [questionText, setQuestionText] = useState("");
    const [questionType, setQuestionType] = useState("MultipleChoice");
    const [options, setOptions] = useState([
        { text: "", points: 0, trait: "General" },
        { text: "", points: 0, trait: "General" }
    ]);

    useEffect(() => {
        loadData();
    }, [quizId]);

    const loadData = async () => {
        try {
            setLoading(true);
            setApiError("");
            const res = await behavioralApi.getQuizById(parsedQuizId);
            setQuiz(res.data);

            const localizedQuestions = (res.data.questions || []).map(q => {
                if (typeof q.options === "string") {
                    try {
                        return { ...q, options: JSON.parse(q.options) };
                    } catch {
                        return { ...q, options: [] };
                    }
                }
                return q;
            });

            setQuestions(localizedQuestions);
        } catch (err) {
            setApiError("Failed to synchronize question set matrix from runtime engine.");
        } finally {
            setLoading(false);
        }
    };

    const handleOptionChange = (index, field, value) => {
        const structuralCopy = [...options];
        structuralCopy[index][field] = field === "points" ? parseInt(value, 10) || 0 : value;
        setOptions(structuralCopy);
    };

    const addOptionRow = () => {
        setOptions([...options, { text: "", points: 0, trait: "General" }]);
    };

    const removeOptionRow = (index) => {
        if (options.length <= 2) return alert("Behavioral modules require at least 2 choice metrics.");
        setOptions(options.filter((_, i) => i !== index));
    };

    const handleOpenCreate = () => {
<<<<<<< HEAD
        if (quiz?.totalQuestionsAllowed > 0 && questions.length >= quiz.totalQuestionsAllowed) {
            alert(`Limit Exceeded: This quiz is configured with a limit of ${quiz.totalQuestionsAllowed} question(s). You cannot add more questions.`);
            return;
        }

=======
>>>>>>> master
        setIsEditMode(false);
        setEditingQuestionId(null);
        setQuestionText("");
        setQuestionType("MultipleChoice");
        setOptions([
            { text: "", points: 0, trait: "Leadership" },
            { text: "", points: 0, trait: "Adaptability" }
        ]);
        setApiError("");
        setIsOpen(true);
    };

    const handleOpenEdit = (q) => {
        setIsEditMode(true);
        setEditingQuestionId(q.id);
        setQuestionText(q.questionText);
        setQuestionType(q.questionType || "MultipleChoice");
        setOptions(q.options && q.options.length > 0 ? q.options : [
            { text: "", points: 0, trait: "General" },
            { text: "", points: 0, trait: "General" }
        ]);
        setApiError("");
        setIsOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError("");
        setSubmitting(true);

        const serializedOptions = JSON.stringify(
            options.map(opt => ({
                text: opt.text.trim(),
                points: parseInt(opt.points, 10) || 0,
                trait: opt.trait.trim() || "General"
            }))
        );

        const cleanPayload = {
            behavioralQuizId: parsedQuizId,
            questionText: questionText.trim(),
            questionType: questionType,
            options: serializedOptions
        };

        try {
            if (isEditMode) {
                const editPayload = { ...cleanPayload, id: editingQuestionId };
                await behavioralApi.updateQuestion(editingQuestionId, editPayload);
            } else {
                await behavioralApi.addQuestion(cleanPayload);
            }
            setIsOpen(false);
            loadData();
        } catch (err) {
            setApiError(err.response?.data?.message || "An unexpected error occurred inside validation pipeline.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Permanently wipe this question layout from SQLite storage?")) return;
        try {
            await behavioralApi.deleteQuestion(id);
            loadData();
        } catch (err) {
            alert("Execution failed while attempting removal.");
        }
    };

    if (loading) return <div className="min-h-screen bg-[#09070F] text-white flex items-center justify-center"><Loader2 className="animate-spin text-violet-500" size={32} /></div>;

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                <div>
                    <Link to="/admin/behavioral-quizzes" className="flex items-center gap-1.5 text-xs text-violet-400 hover:underline mb-1">
                        <ArrowLeft size={12} /> Back to Management Matrix
                    </Link>
                    <h2 className="font-display text-2xl font-bold tracking-tight">{quiz?.title || "Loading Module..."}</h2>
<<<<<<< HEAD
                    <div className="flex items-center gap-3 mt-1">
                        <p className="text-xs text-white/40 max-w-xl">{quiz?.description}</p>
                        {quiz?.totalQuestionsAllowed > 0 && (
                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                                questions.length >= quiz.totalQuestionsAllowed
                                    ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                                    : "bg-violet-500/10 text-violet-300 border-violet-500/20"
                            }`}>
                                Questions: {questions.length} / {quiz.totalQuestionsAllowed} {questions.length >= quiz.totalQuestionsAllowed ? "(Limit Reached)" : ""}
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={handleOpenCreate}
                    disabled={quiz?.totalQuestionsAllowed > 0 && questions.length >= quiz.totalQuestionsAllowed}
                    className={`flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-glow ${
                        quiz?.totalQuestionsAllowed > 0 && questions.length >= quiz.totalQuestionsAllowed
                            ? "bg-white/5 text-white/40 cursor-not-allowed border border-white/10"
                            : "bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white"
                    }`}
                >
=======
                    <p className="text-xs text-white/40 mt-1 max-w-xl">{quiz?.description}</p>
                </div>
                <button onClick={handleOpenCreate} className="flex items-center gap-2 text-xs font-semibold bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 px-4 py-2.5 rounded-xl transition-all shadow-glow">
>>>>>>> master
                    <Plus size={14} /> Add Psychometric Question
                </button>
            </div>

            {questions.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                    <p className="text-white/40 text-sm">No linked questions found for this quiz record configuration.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {questions.map((q, qIdx) => (
                        <div key={q.id} className="border border-white/5 rounded-xl p-5 bg-white/[0.01] hover:border-white/10 transition-all flex justify-between items-start gap-4">
                            <div className="space-y-3 flex-1 w-full">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-violet-500/10 text-violet-400 font-semibold border border-violet-500/10">Q{qIdx + 1}</span>
                                    <h4 className="text-sm font-semibold text-white/90">{q.questionText}</h4>
                                </div>

                                <div className="flex flex-col gap-2 pt-2 w-full">
                                    {Array.isArray(q.options) ? (
                                        q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className="text-xs bg-white/[0.02] border border-white/5 p-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 h-auto w-full leading-relaxed transition-all">
                                                <span className="text-white/70 whitespace-normal break-words flex-1 min-w-0">
                                                    <span className="text-white/30 font-mono mr-1.5">{optIdx + 1}.</span>{opt?.text || ""}
                                                </span>
                                                <div className="shrink-0 flex items-center justify-start sm:justify-end self-start sm:self-center">
                                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 font-semibold tracking-wide">
                                                        +{opt?.points || 0} {opt?.trait || "General"}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-[11px] text-white/30 italic">No valid option metrics array mapped.</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                                <button onClick={() => handleOpenEdit(q)} className="p-2 text-white/40 hover:text-amber-400 border border-white/5 hover:border-white/10 rounded-lg bg-white/[0.01] transition-colors"><Edit3 size={13} /></button>
                                <button onClick={() => handleDelete(q.id)} className="p-2 text-white/40 hover:text-rose-400 border border-white/5 hover:border-rose-500/10 rounded-lg bg-white/[0.01] transition-colors"><Trash2 size={13} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                    <div className="bg-[#0D0B14] border border-white/10 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <h3 className="text-base font-bold mb-4 flex items-center gap-2"><Sparkles size={16} className="text-violet-400" />{isEditMode ? "Modify Behavioral Configuration" : "Construct Psychometric Question"}</h3>
                        {apiError && <div className="mb-4 flex items-start gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg"><AlertCircle size={14} className="mt-0.5 shrink-0" /><p>{apiError}</p></div>}

                        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                            <div>
                                <label className="text-white/50 block mb-1">Question Prompt / Scenario *</label>
                                <textarea required rows={2} placeholder="Enter scenario details..." className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-white focus:border-violet-500 outline-none resize-none" value={questionText} onChange={e => setQuestionText(e.target.value)} />
                            </div>

                            <div className="space-y-2.5">
                                <div className="flex justify-between items-center">
                                    <label className="text-white/50 block font-semibold text-violet-400">Response Evaluation Array Matrix</label>
                                    <button type="button" onClick={addOptionRow} className="text-[10px] font-semibold bg-white/5 hover:bg-white/10 px-2.5 py-1 border border-white/10 rounded-md transition-colors">+ Add Option Row</button>
                                </div>

                                <div className="space-y-2">
                                    {options.map((opt, index) => (
                                        <div key={index} className="flex items-center gap-2 bg-white/[0.01] border border-white/5 p-2 rounded-xl">
                                            <input type="text" required placeholder={`Option Value #${index + 1}`} className="flex-grow bg-white/[0.03] border border-white/10 rounded-lg p-2 text-white focus:border-violet-500 outline-none" value={opt.text} onChange={e => handleOptionChange(index, "text", e.target.value)} />
                                            <input type="text" placeholder="Trait" className="w-24 bg-white/[0.03] border border-white/10 rounded-lg p-2 text-white focus:border-violet-500 outline-none shrink-0" value={opt.trait} onChange={e => handleOptionChange(index, "trait", e.target.value)} />
                                            <input type="number" required placeholder="Pts" className="w-14 bg-white/[0.03] border border-white/10 rounded-lg p-2 text-white focus:border-violet-500 outline-none shrink-0" value={opt.points} onChange={e => handleOptionChange(index, "points", e.target.value)} />
                                            <button type="button" onClick={() => removeOptionRow(index)} className="p-2 text-white/30 hover:text-rose-400 transition-colors shrink-0"><Trash2 size={14} /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/5 mt-6">
                                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-white/60 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" disabled={submitting} className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-1.5">{submitting && <Loader2 size={12} className="animate-spin" />}{isEditMode ? "Update Config" : "Inject Question"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}