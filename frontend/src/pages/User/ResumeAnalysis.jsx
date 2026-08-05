import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    UploadCloud,
    FileText,
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    Zap,
    Building,
    RefreshCw,
    AlertCircle,
    X,
    TrendingUp,
    Target,
    Layers,
    FileCheck
} from "lucide-react";
import { analyzeResume } from "../../api/resume";

export default function ResumeAnalysis() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [report, setReport] = useState(null);
    const fileInputRef = useRef(null);

    // Validation rules
    const MAX_SIZE_MB = 10;
    const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
    const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

    const handleFileSelect = (file) => {
        setError(null);

        if (!file) return;

        const fileExt = "." + file.name.split(".").pop().toLowerCase();
        if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
            setError("Invalid file format. Only PDF (.pdf) and Word (.docx) files are supported.");
            return;
        }

        if (file.size > MAX_SIZE_BYTES) {
            setError(`File size exceeds limit (${MAX_SIZE_MB}MB). Please upload a smaller file.`);
            return;
        }

        setSelectedFile(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleAnalyze = async () => {
        if (!selectedFile) {
            setError("Please select a resume file first.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await analyzeResume(selectedFile);
            setReport(data);
        } catch (err) {
            console.error("Resume analysis error:", err);
            const serverMsg = err.response?.data?.message || err.message;
            if (err.code === "ERR_NETWORK") {
                setError("No Internet / Backend connection failed. Please ensure the server is running.");
            } else if (err.response?.status === 413) {
                setError("File size is too large for server processing.");
            } else {
                setError(serverMsg || "Failed to analyze resume. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setSelectedFile(null);
        setReport(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", ring: "stroke-emerald-500" };
        if (score >= 60) return { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", ring: "stroke-amber-500" };
        return { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", ring: "stroke-rose-500" };
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white px-4 py-8 md:px-8 md:py-12">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Top Navigation */}
                <div className="flex items-center justify-between border-b border-white/5 pb-6">
                    <Link
                        to="/dashboard"
                        className="flex items-center gap-2 text-xs text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-xl border border-white/10 transition-all"
                    >
                        <ArrowLeft size={14} /> Back to Dashboard
                    </Link>

                    <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-xs text-white/50 font-mono uppercase tracking-wider">AI Powered Evaluation</span>
                    </div>
                </div>

                {/* Header Title Banner */}
                <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold">
                        <Sparkles size={14} className="text-violet-400 animate-spin-slow" /> AI Resume Reviewer & ATS Evaluator
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
                        AI Resume Analysis
                    </h1>
                    <p className="text-white/50 text-sm md:text-base leading-relaxed">
                        Upload your candidate resume in PDF or Word format to receive instant ATS compatibility scores, recruiter feedback, missing keywords, and actionable suggestions.
                    </p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3.5 text-rose-300 text-sm animate-fade-in">
                        <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-400" />
                        <div className="flex-1 font-medium">{error}</div>
                        <button onClick={() => setError(null)} className="text-rose-400/60 hover:text-rose-300">
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* MAIN CONTENT AREA */}
                {!report ? (
                    /* UPLOAD SECTION */
                    <div className="max-w-2xl mx-auto bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-xl space-y-6">

                        {/* Drag and Drop Zone */}
                        <div
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={() => !loading && fileInputRef.current?.click()}
                            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-4 ${
                                isDragOver
                                    ? "border-violet-500 bg-violet-500/10 scale-[1.01]"
                                    : selectedFile
                                    ? "border-emerald-500/40 bg-emerald-500/[0.03]"
                                    : "border-white/10 hover:border-white/20 bg-white/[0.01] hover:bg-white/[0.03]"
                            } ${loading ? "pointer-events-none opacity-60" : ""}`}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.docx"
                                className="hidden"
                                onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                                disabled={loading}
                            />

                            {selectedFile ? (
                                <>
                                    <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg">
                                        <FileCheck size={36} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white text-base max-w-xs truncate">{selectedFile.name}</p>
                                        <p className="text-xs text-white/40 mt-1">
                                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for analysis
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleReset();
                                        }}
                                        className="text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg transition-all"
                                    >
                                        Remove File
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="p-4 rounded-2xl bg-violet-500/10 text-violet-400 border border-violet-500/20 shadow-lg">
                                        <UploadCloud size={36} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="font-semibold text-white text-base">
                                            Drag & Drop your Resume here, or <span className="text-violet-400 underline decoration-violet-400/40">Browse</span>
                                        </p>
                                        <p className="text-xs text-white/40">
                                            Compulsory PDF format supported (.pdf, .docx up to 10MB)
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>


                        {/* Primary Action Button */}
                        <button
                            onClick={handleAnalyze}
                            disabled={!selectedFile || loading}
                            className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-xl ${
                                loading || !selectedFile
                                    ? "bg-white/5 text-white/30 cursor-not-allowed border border-white/5"
                                    : "bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-700 hover:from-violet-500 hover:to-indigo-500 text-white shadow-violet-900/30 active:scale-[0.99]"
                            }`}
                        >
                            {loading ? (
                                <>
                                    <RefreshCw size={18} className="animate-spin text-violet-300" />
                                    <span>Analyzing Resume...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    <span>Analyze Resume</span>
                                </>
                            )}
                        </button>

                        {/* Loading Progress State Indicator */}
                        {loading && (
                            <div className="text-center space-y-2 pt-2 animate-pulse">
                                <p className="text-xs text-violet-400 font-medium">
                                    Extracting text & invoking Gemini Senior Hiring Manager AI...
                                </p>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 rounded-full animate-indeterminate"></div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    /* REPORT SECTION */
                    <div className="space-y-8 animate-fade-in">

                        {/* Summary & Overall Score Top Banner */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Overall Gauge Score Card */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4 shadow-xl">
                                <span className="text-xs uppercase tracking-wider text-white/40 font-semibold">Overall Resume Quality</span>
                                
                                <div className="relative flex items-center justify-center">
                                    <svg className="w-36 h-36 transform -rotate-90">
                                        <circle
                                            cx="72"
                                            cy="72"
                                            r="60"
                                            stroke="currentColor"
                                            strokeWidth="10"
                                            className="text-white/5"
                                            fill="transparent"
                                        />
                                        <circle
                                            cx="72"
                                            cy="72"
                                            r="60"
                                            stroke="currentColor"
                                            strokeWidth="10"
                                            strokeDasharray={376.99}
                                            strokeDashoffset={376.99 - (376.99 * report.overallScore) / 100}
                                            strokeLinecap="round"
                                            className={`transition-all duration-1000 ${getScoreColor(report.overallScore).ring}`}
                                            fill="transparent"
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col items-center">
                                        <span className={`text-4xl font-extrabold font-display ${getScoreColor(report.overallScore).text}`}>
                                            {report.overallScore}
                                        </span>
                                        <span className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">out of 100</span>
                                    </div>
                                </div>

                                <div className={`text-xs font-semibold px-3 py-1 rounded-full border ${getScoreColor(report.overallScore).bg} ${getScoreColor(report.overallScore).text} ${getScoreColor(report.overallScore).border}`}>
                                    {report.overallScore >= 80 ? "Excellent Candidate Profile" : report.overallScore >= 60 ? "Good Profile with Scope for Improvement" : "Needs Structural Improvements"}
                                </div>
                            </div>

                            {/* Resume Executive Summary */}
                            <div className="md:col-span-2 bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col justify-between space-y-4 shadow-xl">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                            <FileText size={18} className="text-violet-400" /> Executive Resume Summary
                                        </h3>
                                        <span className="text-xs text-white/40 font-mono">Senior Recruiter Evaluation</span>
                                    </div>
                                    <p className="text-white/70 text-sm leading-relaxed">
                                        {report.summary}
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                    <button
                                        onClick={handleReset}
                                        className="flex items-center gap-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all font-semibold"
                                    >
                                        <RefreshCw size={14} /> Analyze Another Resume
                                    </button>
                                </div>
                            </div>

                        </div>

                        {/* Detailed Score Breakdown Metrics */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <TrendingUp size={18} className="text-indigo-400" /> Detailed Performance Metrics
                            </h3>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                                {[
                                    { label: "ATS Score", score: report.atsScore },
                                    { label: "Technical Skills", score: report.technicalScore },
                                    { label: "Projects Impact", score: report.projectScore },
                                    { label: "Skills Match", score: report.skillsScore },
                                    { label: "Formatting", score: report.resumeFormatting },
                                    { label: "Grammar & Style", score: report.grammarScore },
                                ].map((item, index) => {
                                    const style = getScoreColor(item.score);
                                    return (
                                        <div
                                            key={index}
                                            className={`bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-center space-y-2 hover:border-white/15 transition-all`}
                                        >
                                            <span className="text-[11px] text-white/50 block font-medium truncate">{item.label}</span>
                                            <span className={`text-2xl font-bold font-display ${style.text}`}>{item.score}</span>
                                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${style.bg.replace('/10', '')}`}
                                                    style={{ width: `${item.score}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Strengths & Weaknesses Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Strengths */}
                            <div className="bg-emerald-500/[0.02] border border-emerald-500/20 rounded-3xl p-6 space-y-4 shadow-lg">
                                <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                                    <CheckCircle2 size={18} /> Strong Points & Highlights
                                </h3>
                                <ul className="space-y-2.5">
                                    {report.strengths?.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Weaknesses */}
                            <div className="bg-rose-500/[0.02] border border-rose-500/20 rounded-3xl p-6 space-y-4 shadow-lg">
                                <h3 className="text-base font-bold text-rose-400 flex items-center gap-2">
                                    <AlertTriangle size={18} /> Areas for Improvement
                                </h3>
                                <ul className="space-y-2.5">
                                    {report.weaknesses?.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed bg-rose-500/5 p-3 rounded-xl border border-rose-500/10">
                                            <span className="h-1.5 w-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0"></span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                        </div>

                        {/* Missing Keywords & Recommended Skills */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Missing Keywords */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 space-y-4">
                                <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                                    <Target size={18} /> Missing ATS Keywords
                                </h3>
                                <p className="text-xs text-white/40">Include these industry standard terms to pass automated resume parsers:</p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {report.missingKeywords?.map((kw, idx) => (
                                        <span key={idx} className="text-xs font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-3 py-1.5 rounded-xl">
                                            + {kw}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Suggested Skills */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 space-y-4">
                                <h3 className="text-base font-bold text-violet-400 flex items-center gap-2">
                                    <Zap size={18} /> Recommended Skills to Acquire
                                </h3>
                                <p className="text-xs text-white/40">Highly sought-after technologies for high-paying roles:</p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {report.suggestedSkills?.map((skill, idx) => (
                                        <span key={idx} className="text-xs font-mono bg-violet-500/10 text-violet-300 border border-violet-500/20 px-3 py-1.5 rounded-xl">
                                            ★ {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {/* Project & Formatting Actionable Suggestions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Project Recommendations */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 space-y-4">
                                <h3 className="text-base font-bold text-cyan-400 flex items-center gap-2">
                                    <Layers size={18} /> Project Section Suggestions
                                </h3>
                                <ul className="space-y-2 text-xs text-white/70">
                                    {report.projectSuggestions?.map((sug, idx) => (
                                        <li key={idx} className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/5">
                                            <span className="text-cyan-400 font-bold">•</span>
                                            <span>{sug}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Formatting & ATS Recommendations */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 space-y-4">
                                <h3 className="text-base font-bold text-indigo-400 flex items-center gap-2">
                                    <FileCheck size={18} /> Formatting & ATS Suggestions
                                </h3>
                                <ul className="space-y-2 text-xs text-white/70">
                                    {report.improvementSuggestions?.map((sug, idx) => (
                                        <li key={idx} className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/5">
                                            <span className="text-indigo-400 font-bold">•</span>
                                            <span>{sug}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                        </div>

                        {/* Target Company & Placement Readiness Assessment */}
                        {report.companyReadiness && (
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 space-y-4">
                                <h3 className="text-base font-bold text-white flex items-center gap-2">
                                    <Building size={18} className="text-violet-400" /> Placement Readiness & Company Suitability
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-1">
                                        <span className="text-[11px] text-white/40 uppercase font-semibold block">Product Based</span>
                                        <p className="text-xs text-violet-300 font-medium">{report.companyReadiness.productBased}</p>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-1">
                                        <span className="text-[11px] text-white/40 uppercase font-semibold block">Service Based</span>
                                        <p className="text-xs text-emerald-300 font-medium">{report.companyReadiness.serviceBased}</p>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-1">
                                        <span className="text-[11px] text-white/40 uppercase font-semibold block">Startups</span>
                                        <p className="text-xs text-cyan-300 font-medium">{report.companyReadiness.startup}</p>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-1">
                                        <span className="text-[11px] text-white/40 uppercase font-semibold block">FAANG Readiness</span>
                                        <p className="text-xs text-amber-300 font-medium">{report.companyReadiness.faangReadiness}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                )}

            </div>
        </div>
    );
}
