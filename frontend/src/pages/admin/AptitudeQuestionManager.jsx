import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, HelpCircle, Loader2 } from "lucide-react";
import { aptitudeApi } from "../../api/aptitude";

export default function AptitudeQuestionManager() {
    const { quizId } = useParams();

    const [questions, setQuestions] = useState([]);
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState("");

    // Form State
    const [questionText, setQuestionText] = useState("");
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correctOption, setCorrectOption] = useState(0);

    useEffect(() => {
        if (quizId) {
            fetchQuizQuestions();
        }
    }, [quizId]);

    const fetchQuizQuestions = async () => {
        try {
            setLoading(true);
            setApiError("");
            const [quizRes, questionsRes] = await Promise.all([
                aptitudeApi.getQuizById(quizId),
                aptitudeApi.getQuestionsByQuizId(quizId),
            ]);
            setQuiz(quizRes.data);

            // Handles both res.data.questions and direct res.data responses
            const loadedQuestions = questionsRes.data?.questions || questionsRes.data || [];
            setQuestions(Array.isArray(loadedQuestions) ? loadedQuestions : []);
        } catch (error) {
            console.error("Failed to fetch questions:", error);
            setApiError("Failed to load questions from server.");
        } finally {
            setLoading(false);
        }
    };

    const handleOptionChange = (index, value) => {
        const updated = [...options];
        updated[index] = value;
        setOptions(updated);
    };

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        if (!questionText.trim()) return;

        const newQuestion = {
            quizId, // Embedded in payload for single-argument addQuestion call
            question: questionText.trim(),
            options: options.map((opt) => opt.trim()),
            correctOption: Number(correctOption),
        };

        try {
            setSaving(true);
            setApiError("");
            const res = await aptitudeApi.addQuestion(newQuestion);
            
            const savedQuestion = res.data?.question || res.data || res;
            setQuestions((prev) => [...prev, savedQuestion]);

            // Reset Form
            setQuestionText("");
            setOptions(["", "", "", ""]);
            setCorrectOption(0);
        } catch (error) {
            console.error("Failed to add question:", error);
            setApiError("Failed to save question. Please check backend validation.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteQuestion = async (id) => {
        if (!window.confirm("Are you sure you want to delete this question?")) return;

        try {
            await aptitudeApi.deleteQuestion(id);
            setQuestions((prev) => prev.filter((q) => q.id !== id && q._id !== id));
        } catch (error) {
            console.error("Failed to delete question:", error);
            alert("Could not delete question.");
        }
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-8 max-w-5xl mx-auto font-sans">
            {/* Header Block */}
            <div className="border-b border-white/5 pb-6 mb-8">
                <Link
                    to="/admin/aptitude-quizzes"
                    className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:underline mb-2"
                >
                    <ArrowLeft size={12} />
                    Back to Aptitude Management Matrix
                </Link>

                <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                    <HelpCircle className="text-violet-400" size={28} />
                    {quiz?.title ? `Manage Questions - ${quiz.title}` : `Manage Aptitude Questions (Quiz ID: #${quizId})`}
                </h2>
                <p className="text-white/40 text-xs mt-1">
                    Add new aptitude questions or remove existing ones for this assessment module.
                </p>
                {quiz && (
                    <p className="text-[11px] text-white/30 mt-1.5 font-mono">
                        {questions.length} / {quiz.totalQuestionsAllowed} questions used
                    </p>
                )}
            </div>

            {/* Error Banner */}
            {apiError && (
                <div className="mb-6 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs p-3 rounded-xl">
                    {apiError}
                </div>
            )}

            {/* Question Creation Form */}
            <form onSubmit={handleAddQuestion} className="bg-[#0C0A14] border border-white/10 p-6 rounded-2xl mb-8">
                <h3 className="text-base font-bold text-white mb-4">Add New Question</h3>

                {quiz && questions.length >= quiz.totalQuestionsAllowed && (
                    <div className="mb-5 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs p-3 rounded-xl">
                        This quiz has reached its limit of {quiz.totalQuestionsAllowed} questions. Increase "Max Questions" on the quiz to add more.
                    </div>
                )}

                <fieldset disabled={quiz && questions.length >= quiz.totalQuestionsAllowed} className="disabled:opacity-40">
                <div className="mb-5">
                    <label className="block text-xs font-semibold text-white/70 mb-2">Question Prompt *</label>
                    <textarea
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder="Enter question prompt..."
                        className="w-full bg-[#120F1D] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-violet-500 resize-none"
                        rows={3}
                        required
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-xs font-semibold text-white/70 mb-2">
                        Options (Select radio for correct answer) *
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {options.map((option, idx) => (
                            <div key={idx} className="flex items-center gap-2.5 bg-[#120F1D] p-2.5 rounded-xl border border-white/10">
                                <input
                                    type="radio"
                                    name="correctOption"
                                    checked={correctOption === idx}
                                    onChange={() => setCorrectOption(idx)}
                                    className="accent-violet-600 cursor-pointer w-4 h-4"
                                />
                                <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                                    placeholder={`Option ${idx + 1}`}
                                    className="w-full bg-transparent text-xs text-white focus:outline-none"
                                    required
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-50"
                >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    Save Question
                </button>
                </fieldset>
            </form>

            {/* Questions List */}
            <div className="space-y-4">
                <h3 className="text-base font-bold text-white">Configured Questions ({questions.length})</h3>

                {loading ? (
                    <div className="flex items-center gap-2 text-white/40 text-xs py-6">
                        <Loader2 size={16} className="animate-spin text-violet-400" />
                        Loading question instances...
                    </div>
                ) : questions.length === 0 ? (
                    <div className="border border-dashed border-white/10 rounded-2xl py-12 px-6 text-center bg-white/[0.01]">
                        <p className="text-white/40 text-xs">No questions created for this quiz yet.</p>
                    </div>
                ) : (
                    questions.map((q, index) => {
                        const questionId = q.id || q._id;
                        return (
                            <div key={questionId || index} className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl flex justify-between items-start">
                                <div className="space-y-2.5">
                                    <p className="font-semibold text-sm">
                                        <span className="text-violet-400 mr-2">Q{index + 1}.</span>
                                        {q.question}
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/60 pl-4">
                                        {q.options?.map((opt, i) => (
                                            <span
                                                key={i}
                                                className={i === q.correctOption ? "text-violet-400 font-medium flex items-center gap-1" : ""}
                                            >
                                                • {opt} {i === q.correctOption && "(Correct Answer)"}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleDeleteQuestion(questionId)}
                                    className="text-white/30 hover:text-rose-400 p-2 rounded-lg hover:bg-rose-500/10 transition-all"
                                    title="Delete Question"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}