import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { codingApi } from "../../api/coding";
import { useAuth } from "../../context/AuthContext";
import { Code, Clock, AlertTriangle, Send, Loader2, RefreshCw, CheckCircle2, FileCode } from "lucide-react";

export default function CodingQuizTake() {
    const { contestId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // Session & Contest State
    const [sessionData, setSessionData] = useState(null);
    const [contest, setContest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

    // Code State per Question: questionId -> { code: string, language: string }
    const [codeDrafts, setCodeDrafts] = useState({});
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const timerRef = useRef(null);
    const initializingRef = useRef(false);

    const getDefaultTemplate = (language, title) => {
        switch (language.toLowerCase()) {
            case "java":
                return `public class Solution {\n    public static void main(String[] args) {\n        // Write your solution logic here\n    }\n}`;
            case "python":
                return `# Python 3 Solution for ${title || "Problem"}\nimport sys\n\ndef main():\n    # Write your solution logic here\n    pass\n\nif __name__ == "__main__":\n    main()\n`;
            case "cpp":
                return `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Write your solution logic here\n    return 0;\n}`;
            case "javascript":
                return `// JavaScript Solution\nfunction main() {\n    // Write your solution logic here\n}\n\nmain();\n`;
            default:
                return `// Write code here`;
        }
    };

    // 1. Initial Session Load & Security Hooks
    useEffect(() => {
        if (!user?.id) return;
        if (!initializingRef.current) {
            initializingRef.current = true;
            initializeSession();
        }

        // 🔐 Security Rule: Push state to prevent browser Back button from leaving live test
        window.history.pushState(null, "", window.location.href);
        const handlePopState = (e) => {
            window.history.pushState(null, "", window.location.href);
            alert("⚠️ Navigation is locked during active coding assessment session.");
        };
        window.addEventListener("popstate", handlePopState);

        // 🔐 Security Rule: Warn before browser reload or close
        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = "Assessment in progress. Leaving will not pause your timer!";
            return e.returnValue;
        };
        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("popstate", handlePopState);
            window.removeEventListener("beforeunload", handleBeforeUnload);
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [contestId, user]);

    const initializeSession = async () => {
        try {
            setLoading(true);
            setErrorMsg("");

            // 1. Start or Resume Backend Session
            const sessionRes = await codingApi.startOrResumeQuiz(contestId, user.id);
            const sess = sessionRes.data.session;
            const remaining = sessionRes.data.remainingSeconds;

            setSessionData(sess);
            setRemainingSeconds(remaining);

            // 2. Load Contest & Questions
            const contestRes = await codingApi.getContestById(contestId);
            const contestDetail = contestRes.data;
            const qList = contestDetail.questions || [];

            setContest(contestDetail);
            setQuestions(qList);

            // 3. Restore Local Drafts if present
            const cacheKey = `coding_session_draft_${sess.id}`;
            const cached = localStorage.getItem(cacheKey);
            let initialDrafts = {};

            if (cached) {
                try { initialDrafts = JSON.parse(cached); } catch {}
            }

            qList.forEach((q) => {
                if (!initialDrafts[q.id]) {
                    initialDrafts[q.id] = {
                        code: getDefaultTemplate("java", q.title),
                        language: "java"
                    };
                }
            });

            setCodeDrafts(initialDrafts);

            // 4. Start Live Countdown Timer
            startTimer(remaining, sess.id, qList, initialDrafts);

        } catch (err) {
            console.error("Session init error:", err);
            const msg = err.response?.data?.message || "Failed to start coding session.";
            setErrorMsg(msg);
        } finally {
            setLoading(false);
        }
    };

    const startTimer = (initialSecs, responseId, qList, currentDrafts) => {
        if (timerRef.current) clearInterval(timerRef.current);
        let secLeft = initialSecs;

        timerRef.current = setInterval(() => {
            secLeft -= 1;
            setRemainingSeconds(secLeft);

            if (secLeft <= 0) {
                clearInterval(timerRef.current);
                alert("⏰ Time is up! Submitting your code assessment now...");
                autoSubmitAssessment(responseId, qList, currentDrafts);
            }
        }, 1000);
    };

    const handleCodeChange = (qId, newCode) => {
        const updated = {
            ...codeDrafts,
            [qId]: {
                ...codeDrafts[qId],
                code: newCode
            }
        };
        setCodeDrafts(updated);

        // Auto-save local draft
        if (sessionData?.id) {
            localStorage.setItem(`coding_session_draft_${sessionData.id}`, JSON.stringify(updated));
        }
    };

    const handleLanguageChange = (qId, newLang) => {
        const currentCode = codeDrafts[qId]?.code || "";
        const isTemplate = currentCode === "" || currentCode.includes("Solution") || currentCode.includes("main");
        const activeQ = questions.find(q => q.id === qId);

        const newCode = isTemplate ? getDefaultTemplate(newLang, activeQ?.title) : currentCode;

        const updated = {
            ...codeDrafts,
            [qId]: {
                code: newCode,
                language: newLang
            }
        };
        setCodeDrafts(updated);

        if (sessionData?.id) {
            localStorage.setItem(`coding_session_draft_${sessionData.id}`, JSON.stringify(updated));
        }
    };

    const resetCurrentCode = (qId) => {
        const activeQ = questions.find(q => q.id === qId);
        const lang = codeDrafts[qId]?.language || "java";
        handleCodeChange(qId, getDefaultTemplate(lang, activeQ?.title));
    };

    const handleSubmitAll = async () => {
        if (!window.confirm("Are you sure you want to submit your coding assessment? All written code will be evaluated by Gemini AI.")) {
            return;
        }
        await autoSubmitAssessment(sessionData.id, questions, codeDrafts);
    };

    const autoSubmitAssessment = async (responseId, qList, drafts) => {
        try {
            setSubmitting(true);
            if (timerRef.current) clearInterval(timerRef.current);

            const submissions = (qList || questions).map((q) => {
                const item = (drafts || codeDrafts)[q.id] || {};
                return {
                    questionId: q.id,
                    submittedCode: item.code || "",
                    language: item.language || "java"
                };
            });

            await codingApi.submitQuizAnswers(responseId, { submissions });

            // Clear cache
            localStorage.removeItem(`coding_session_draft_${responseId}`);

            // Navigate to report view
            navigate(`/coding/report/${responseId}`, { replace: true });
        } catch (err) {
            console.error("Submission failed:", err);
            alert(err.response?.data?.message || "Assessment submission error. Please try again.");
            setSubmitting(false);
        }
    };

    const formatTimer = (totalSecs) => {
        if (totalSecs <= 0) return "00:00";
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#07050A] text-white flex flex-col items-center justify-center p-6">
                <Loader2 className="animate-spin text-emerald-400 mb-4" size={36} />
                <p className="text-white/60 text-sm">Initializing secure coding assessment session...</p>
            </div>
        );
    }

    if (errorMsg) {
        return (
            <div className="min-h-screen bg-[#07050A] text-white flex items-center justify-center p-6">
                <div className="bg-[#0D0B14] border border-rose-500/20 max-w-md w-full p-8 rounded-2xl text-center space-y-4">
                    <AlertTriangle className="text-rose-400 mx-auto" size={40} />
                    <h2 className="text-xl font-bold text-white">Session Initialization Failed</h2>
                    <p className="text-rose-300/80 text-xs">{errorMsg}</p>
                    <button
                        onClick={() => navigate("/coding/quizzes")}
                        className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl text-xs font-semibold"
                    >
                        Return to Contest List
                    </button>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[activeQuestionIndex];
    const currentQuestionId = currentQuestion?.id;
    const activeDraft = codeDrafts[currentQuestionId] || { code: "", language: "java" };

    const lineCount = Math.max(activeDraft.code.split('\n').length, 12);
    const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

    const attemptedCount = questions.filter(q => {
        const code = codeDrafts[q.id]?.code || "";
        return code.trim().length > 30;
    }).length;

    return (
        <div className="min-h-screen bg-[#07050A] text-white flex flex-col font-sans select-none">
            {/* Header Workspace Navbar */}
            <div className="h-16 border-b border-white/10 bg-[#0A0812] px-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <Code size={18} />
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white flex items-center gap-2">
                            {contest?.title || "Coding Assessment"}
                        </h1>
                        <p className="text-[11px] text-white/40">
                            Candidate: <span className="text-white/80">{user?.name || "Student"}</span> • Candidate Progress: {attemptedCount}/{questions.length} Solved
                        </p>
                    </div>
                </div>

                {/* Ticking Live Countdown Timer */}
                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-bold border transition-colors ${
                        remainingSeconds < 300
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    }`}>
                        <Clock size={16} />
                        <span>{formatTimer(remainingSeconds)}</span>
                    </div>

                    <button
                        onClick={handleSubmitAll}
                        disabled={submitting}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-900/30 transition-all"
                    >
                        {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        Submit Assessment
                    </button>
                </div>
            </div>

            {/* Split Workspace Main Body */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel: Problem Statement & Navigation */}
                <div className="w-1/2 border-r border-white/10 bg-[#0A0812] flex flex-col">
                    {/* Problem Selector Tabs */}
                    <div className="flex items-center border-b border-white/5 bg-white/[0.01] px-4 pt-3 gap-2 overflow-x-auto">
                        {questions.map((q, idx) => (
                            <button
                                key={q.id}
                                onClick={() => setActiveQuestionIndex(idx)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold border-t border-x transition-all shrink-0 ${
                                    activeQuestionIndex === idx
                                        ? "bg-[#0D0B14] text-emerald-400 border-emerald-500/30 border-b-transparent"
                                        : "bg-transparent text-white/40 border-transparent hover:text-white/80"
                                }`}
                            >
                                <span>Problem {idx + 1}</span>
                                {codeDrafts[q.id]?.code?.trim().length > 30 && (
                                    <CheckCircle2 size={12} className="text-emerald-400" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Question Content */}
                    {currentQuestion && (
                        <div className="flex-1 p-6 overflow-y-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-white">{currentQuestion.title}</h2>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        {currentQuestion.difficulty || "Medium"}
                                    </span>
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-white/5 text-white/50 border border-white/10">
                                        {currentQuestion.marks || 10} Marks
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="text-xs uppercase tracking-wider font-bold text-white/40">Description</h4>
                                <div className="bg-[#0D0B14] border border-white/5 p-4 rounded-xl text-xs text-white/80 leading-relaxed whitespace-pre-line">
                                    {currentQuestion.problemStatement}
                                </div>
                            </div>

                            {(currentQuestion.sampleInput || currentQuestion.sampleOutput) && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {currentQuestion.sampleInput && (
                                        <div className="space-y-1.5">
                                            <h4 className="text-[11px] uppercase tracking-wider font-bold text-white/40">Sample Input</h4>
                                            <pre className="bg-[#050408] border border-white/5 text-emerald-300 p-3 rounded-xl text-xs font-mono overflow-x-auto">
                                                {currentQuestion.sampleInput}
                                            </pre>
                                        </div>
                                    )}
                                    {currentQuestion.sampleOutput && (
                                        <div className="space-y-1.5">
                                            <h4 className="text-[11px] uppercase tracking-wider font-bold text-white/40">Sample Output</h4>
                                            <pre className="bg-[#050408] border border-white/5 text-emerald-300 p-3 rounded-xl text-xs font-mono overflow-x-auto">
                                                {currentQuestion.sampleOutput}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            )}

                            {currentQuestion.constraints && (
                                <div className="space-y-1.5">
                                    <h4 className="text-[11px] uppercase tracking-wider font-bold text-white/40">Constraints</h4>
                                    <div className="bg-[#050408] border border-white/5 p-3 rounded-xl text-xs font-mono text-white/60">
                                        {currentQuestion.constraints}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Panel: Live Code Editor Workspace */}
                <div className="w-1/2 bg-[#050408] flex flex-col">
                    {/* Editor Toolbar */}
                    <div className="h-12 border-b border-white/10 bg-[#0A0812] px-4 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2">
                            <FileCode size={16} className="text-emerald-400" />
                            <span className="text-xs text-white/60 font-semibold">Language:</span>
                            <select
                                className="bg-[#141022] border border-white/10 text-white text-xs font-semibold rounded-lg px-3 py-1 outline-none focus:border-emerald-500"
                                value={activeDraft.language}
                                onChange={(e) => handleLanguageChange(currentQuestionId, e.target.value)}
                            >
                                <option value="java">Java 21</option>
                                <option value="python">Python 3</option>
                                <option value="cpp">C++ 20</option>
                                <option value="javascript">JavaScript (Node.js)</option>
                            </select>
                        </div>

                        <button
                            onClick={() => resetCurrentCode(currentQuestionId)}
                            className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors"
                            title="Reset Starter Template"
                        >
                            <RefreshCw size={13} /> Reset Starter Template
                        </button>
                    </div>

                    {/* Textarea Code Editor with Gutter Line Numbers */}
                    <div className="flex-1 flex bg-[#06040A] overflow-hidden font-mono text-xs relative">
                        {/* Line Numbers Gutter */}
                        <div className="w-12 py-4 bg-[#090710] text-white/20 select-none text-right pr-3 font-mono text-xs shrink-0 border-r border-white/5">
                            {lineNumbers.map(n => (
                                <div key={n} className="leading-6">{n}</div>
                            ))}
                        </div>

                        {/* Live Code Input */}
                        <textarea
                            spellCheck={false}
                            value={activeDraft.code}
                            onChange={(e) => handleCodeChange(currentQuestionId, e.target.value)}
                            className="flex-1 bg-transparent text-emerald-200 p-4 font-mono text-xs leading-6 outline-none resize-none selection:bg-emerald-500/30 border-none"
                            placeholder="Write or paste your code solution here..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
