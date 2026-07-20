import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { behavioralApi } from "../../api/behavioral";
import { useAuth } from "../../context/AuthContext";
import { Loader2, Timer } from "lucide-react";

export default function QuizTake() {
    const { quizId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [sessionId, setSessionId] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🛡️ IMPROVEMENT: Double-submission protection state
    const [isSubmitting, setIsSubmitting] = useState(false);

    const timerRef = useRef(null);

    useEffect(() => {
        initializeAssessment();

        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = "Warning: Refreshing or closing this tab will NOT pause your quiz countdown timer.";
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            clearInterval(timerRef.current);
        };
    }, [quizId]);

    const initializeAssessment = async () => {
        try {
            setLoading(true);

            // 1️⃣ Fetch quiz configurations
            const quizMeta = await behavioralApi.getQuizById(quizId);
            setQuiz(quizMeta.data);

            const dynamicQuestions = (quizMeta.data.questions || []).map(q => {
                let parsedOptions = q.options;
                if (typeof parsedOptions === "string") {
                    try {
                        parsedOptions = JSON.parse(parsedOptions);
                    } catch {
                        parsedOptions = [];
                    }
                }
                return { ...q, options: Array.isArray(parsedOptions) ? parsedOptions : [] };
            });
            setQuestions(dynamicQuestions);

            // 2️⃣ Start or Resume backend tracking session
            const sessionRes = await behavioralApi.startOrResumeQuiz(quizId, user.id);
            const activeSessionId = sessionRes.data.session.id;
            setSessionId(activeSessionId);

            // 🔒 IMPROVEMENT: Secure active session identifier to browser memory right away
            localStorage.setItem(`active_behavioral_session_${quizId}`, activeSessionId);

            // Synchronize server timers
            const initialSecondsLeft = sessionRes.data.remainingSeconds;
            setTimeLeft(initialSecondsLeft > 0 ? initialSecondsLeft : 0);

            // 3️⃣ Sync answered questions from Local Storage draft cache
            const localCachedAnswers = localStorage.getItem(`quiz_cache_${activeSessionId}`);
            if (localCachedAnswers) setAnswers(JSON.parse(localCachedAnswers));

            startCountdownTracker();
        } catch (err) {
            alert(err.response?.data?.message || "Failed initializing parameters.");
            navigate("/dashboard");
        } finally {
            setLoading(false);
        }
    };

    const startCountdownTracker = () => {
        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    handleAutoForceSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleSelectOption = (questionId, optionValue) => {
        const updated = { ...answers, [questionId]: optionValue };
        setAnswers(updated);
        localStorage.setItem(`quiz_cache_${sessionId}`, JSON.stringify(updated));
    };

    const handleAutoForceSubmit = () => {
        alert("Time window completely exhausted! Force compiling your selected records.");
        executeSubmissionSequence();
    };

    const executeSubmissionSequence = async () => {
        if (isSubmitting) return; // 🛡️ Abort overlapping click triggers instantly

        clearInterval(timerRef.current);
        setIsSubmitting(true);
        setLoading(true);

        try {
            const payload = {
                answers: answers,
                absoluteScore: 0
            };

            // 1️⃣ Run submission handshake against the server pipeline
            const response = await behavioralApi.submitQuizAnswers(sessionId, payload);

            // 🗑️ Clear out local state logs cleanly upon success
            localStorage.removeItem(`quiz_cache_${sessionId}`);
            localStorage.removeItem(`active_behavioral_session_${quizId}`);

            // 2️⃣ Double-check deep data nodes mapping out target report ID
            let finalReportId = sessionId;
            if (response) {
                if (response.data && response.data.responseId) {
                    finalReportId = response.data.responseId;
                } else if (response.responseId) {
                    finalReportId = response.responseId;
                } else if (response.data && response.data.id) {
                    finalReportId = response.data.id;
                }
            }

            // 🚀 Forward user directly into your standalone, custom summary template page
            navigate(`/behavioral/report/${finalReportId}`);
        } catch (err) {
            console.error("Submission error tracking logs:", err);
            alert("Submission error encountered during compilation.");
            setIsSubmitting(false);
            setLoading(false);
        }
    };

    const formatTimerString = (seconds) => {
        if (!seconds || seconds <= 0) return "00:00";
        const m = Math.floor(seconds / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    const currentQuestion = useMemo(() => {
        return questions[currentIdx] || null;
    }, [questions, currentIdx]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="animate-spin text-violet-500" size={32} />
                    {isSubmitting && <p className="text-xs text-white/50 animate-pulse">Gemini Engine Compiling Psychological Report Matrix...</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-2xl bg-[#0D0B14] border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent" />

                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                    <div>
                        <h2 className="text-sm font-bold">{quiz?.title}</h2>
                        <p className="text-[10px] text-white/40 mt-0.5">Continuous Monitoring Security Engine Active</p>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${timeLeft < 60 ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse' : 'bg-white/5 border-white/10 text-violet-400'}`}>
                        <Timer size={14} /> {formatTimerString(timeLeft)}
                    </div>
                </div>

                {currentQuestion && (
                    <div className="space-y-6">
                        <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl">
                            <span className="text-[10px] font-mono text-violet-400">Question {currentIdx + 1} of {questions.length}</span>
                            <h3 className="text-sm font-medium text-white/90 mt-2 leading-relaxed">{currentQuestion.questionText}</h3>
                        </div>

                        <div className="space-y-2.5">
                            {currentQuestion.options && currentQuestion.options.length > 0 ? (
                                currentQuestion.options.map((opt, oIdx) => {
                                    const isTextNumeric = typeof opt === "object" && opt !== null && !isNaN(opt.text) && opt.text.trim() !== "";
                                    const optionText = isTextNumeric ? opt.trait : (typeof opt === "object" ? opt.text : opt);
                                    const isSelected = answers[currentQuestion.id] === optionText;

                                    return (
                                        <button
                                            key={oIdx}
                                            type="button"
                                            disabled={isSubmitting}
                                            onClick={() => handleSelectOption(currentQuestion.id, optionText)}
                                            className={`w-full text-left p-4 rounded-xl border text-xs flex items-center justify-between transition-all outline-none leading-relaxed min-h-[52px] h-auto whitespace-normal break-words ${isSelected
                                                ? 'bg-violet-600/10 border-violet-500 text-violet-300 font-medium'
                                                : 'bg-white/[0.01] border-white/5 hover:border-white/10 text-white/70'
                                                }`}
                                        >
                                            <span className="flex-1 pr-2">{optionText}</span>
                                        </button>
                                    );
                                })
                            ) : (
                                <p className="text-xs text-white/30 italic">No option metrics loaded for this question node.</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <button
                                type="button"
                                disabled={currentIdx === 0 || isSubmitting}
                                onClick={() => setCurrentIdx(prev => prev - 1)}
                                className="text-xs text-white/40 hover:text-white disabled:opacity-10 transition-colors"
                            >
                                Previous
                            </button>

                            {currentIdx < questions.length - 1 ? (
                                <button
                                    type="button"
                                    disabled={!answers[currentQuestion.id] || isSubmitting}
                                    onClick={() => setCurrentIdx(prev => prev + 1)}
                                    className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs disabled:opacity-20 transition-all"
                                >
                                    Next
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={executeSubmissionSequence}
                                    className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-semibold shadow-lg disabled:opacity-40 transition-all"
                                >
                                    {isSubmitting ? "Compiling Analysis..." : "Finalize & Submit Assessment"}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}