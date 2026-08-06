import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    ArrowLeft, Clock, UploadCloud, FileText, CheckCircle, AlertCircle,
    Download, Send, RefreshCw, Award, Lock, Sparkles, TrendingUp, AlertTriangle
} from "lucide-react";
import {
    getStudentAssignmentById, uploadStudentAssignmentFile, finalizeStudentSubmission,
    getDownloadFileUrl
} from "../../api/assignment";

export default function StudentAssignmentTake() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Selected file & session state
    const [selectedFile, setSelectedFile] = useState(null);
    const [submissionData, setSubmissionData] = useState(null);

    // Live Countdown Timer state
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        loadAssignmentData();
    }, [id]);

    const loadAssignmentData = async () => {
        setLoading(true);
        try {
            const res = await getStudentAssignmentById(id);
            const data = res.data;
            setAssignment(data);

            if (data.studentSubmission) {
                setSubmissionData(data.studentSubmission);
            }
        } catch (err) {
            console.error("Failed to load assignment:", err);
            setErrorMsg("Could not load assignment details.");
        } finally {
            setLoading(false);
        }
    };

    const getRemainingTime = () => {
        if (!assignment?.deadline) return { expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
        const deadlineTime = new Date(assignment.deadline).getTime();
        const diff = deadlineTime - now;

        if (diff <= 0) return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        return { expired: false, days, hours, minutes, seconds };
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setErrorMsg("");
        setSuccessMsg("");

        // Validation 1: Empty file
        if (file.size === 0) {
            setErrorMsg("Selected file is empty.");
            return;
        }

        // Validation 2: File size
        const maxBytes = assignment?.maxFileSize || 10485760;
        if (file.size > maxBytes) {
            setErrorMsg(`File size (${Math.round(file.size / (1024 * 1024))} MB) exceeds allowed limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
            return;
        }

        // Validation 3: File type extension
        const ext = file.name.substring(file.name.lastIndexOf(".") + 1).toLowerCase();
        const allowedStr = assignment?.allowedFileTypes || "PDF,DOC,DOCX,ZIP,PPT,PPTX";
        const allowedList = allowedStr.split(",").map(s => s.trim().toLowerCase());

        if (!allowedList.includes(ext)) {
            setErrorMsg(`File type '.${ext}' is not allowed. Allowed formats: ${allowedStr}`);
            return;
        }

        setSelectedFile(file);
    };

    const handleUploadFile = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setErrorMsg("");
        setSuccessMsg("");

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);

            const res = await uploadStudentAssignmentFile(id, formData);
            setSuccessMsg("File uploaded successfully as draft! You can preview it below before clicking 'Final Submit'.");

            // Refresh attempt details
            await loadAssignmentData();
            setSelectedFile(null);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "File upload failed.");
        } finally {
            setUploading(false);
        }
    };

    const handleFinalSubmit = async () => {
        if (!window.confirm("Are you sure you want to finalize your submission? Once submitted, your response will be locked.")) {
            return;
        }

        setSubmitting(true);
        setErrorMsg("");
        setSuccessMsg("");

        try {
            await finalizeStudentSubmission(id);
            setSuccessMsg("Assignment submitted successfully! Your attempt has been locked.");
            await loadAssignmentData();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Final submission failed.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 flex items-center justify-center">
                <div className="text-white/50 text-sm">Loading assignment details...</div>
            </div>
        );
    }

    if (!assignment) {
        return (
            <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-4xl mx-auto">
                <div className="text-rose-400 text-sm">Assignment not found or inactive.</div>
            </div>
        );
    }

    const timer = getRemainingTime();
    const isExpired = timer.expired;
    const submissionStatus = submissionData?.submissionStatus || assignment.studentSubmissionStatus || "NOT_STARTED";
    const isLocked = submissionStatus === "SUBMITTED" || submissionStatus === "EVALUATED" || submissionStatus === "PENDING_EVALUATION";
    const canUpload = (!isExpired || assignment.allowLateSubmission) && (!isLocked || assignment.allowResubmission);
    const evalData = submissionData?.evaluation;

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-6xl mx-auto">
            {/* Upper Nav */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <Link
                        to="/student/assignments"
                        className="inline-flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mb-2 transition-colors"
                    >
                        <ArrowLeft size={14} /> Back to Assignments
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight font-display">{assignment.title}</h1>
                    <p className="text-white/50 text-sm mt-1">
                        Category: <span className="text-violet-300 font-semibold">{assignment.subject || "General"}</span> • Maximum Marks:{" "}
                        <span className="text-emerald-400 font-bold">{assignment.maxMarks} pts</span>
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={loadAssignmentData}
                        className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>
            </div>

            {/* Countdown Banner */}
            <div className={`p-6 rounded-2xl border mb-8 flex flex-col md:flex-row items-center justify-between gap-6 ${
                isExpired
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    : "bg-gradient-to-r from-violet-900/30 via-indigo-900/20 to-purple-900/30 border-violet-500/30"
            }`}>
                <div className="flex items-center gap-3">
                    <Clock size={28} className={isExpired ? "text-rose-400" : "text-amber-400"} />
                    <div>
                        <div className="text-xs uppercase font-bold tracking-wider text-white/60">
                            {isExpired ? "Submission Status" : "Deadline Countdown Timer"}
                        </div>
                        <div className="text-sm font-semibold text-white mt-0.5">
                            {isExpired ? "Deadline has Expired" : `Due by ${new Date(assignment.deadline).toLocaleString()}`}
                        </div>
                    </div>
                </div>

                {!isExpired ? (
                    <div className="flex items-center gap-3 font-mono">
                        <div className="bg-black/40 border border-white/10 rounded-xl p-3 text-center min-w-[64px]">
                            <div className="text-xl font-bold text-white">{timer.days}</div>
                            <div className="text-[10px] text-white/40 uppercase">Days</div>
                        </div>
                        <span className="text-xl font-bold text-white/30">:</span>
                        <div className="bg-black/40 border border-white/10 rounded-xl p-3 text-center min-w-[64px]">
                            <div className="text-xl font-bold text-white">{timer.hours}</div>
                            <div className="text-[10px] text-white/40 uppercase">Hours</div>
                        </div>
                        <span className="text-xl font-bold text-white/30">:</span>
                        <div className="bg-black/40 border border-white/10 rounded-xl p-3 text-center min-w-[64px]">
                            <div className="text-xl font-bold text-amber-300">{timer.minutes}</div>
                            <div className="text-[10px] text-white/40 uppercase">Mins</div>
                        </div>
                        <span className="text-xl font-bold text-white/30">:</span>
                        <div className="bg-black/40 border border-white/10 rounded-xl p-3 text-center min-w-[64px]">
                            <div className="text-xl font-bold text-amber-400 animate-pulse">{timer.seconds}</div>
                            <div className="text-[10px] text-white/40 uppercase">Secs</div>
                        </div>
                    </div>
                ) : (
                    <div className="text-xs font-bold text-rose-400 uppercase bg-rose-500/20 px-3.5 py-2 rounded-xl border border-rose-500/30">
                        Uploads Disabled
                    </div>
                )}
            </div>

            {/* Error & Success Messages */}
            {errorMsg && (
                <div className="p-4 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle size={16} /> {errorMsg}
                </div>
            )}
            {successMsg && (
                <div className="p-4 mb-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle size={16} /> {successMsg}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Assignment Details & Instructions */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                            <FileText size={18} className="text-violet-400" /> Instructions & Guidelines
                        </h2>

                        <div>
                            <div className="text-white/40 text-[11px] uppercase tracking-wider font-semibold">Description</div>
                            <p className="text-xs text-white/80 mt-1 leading-relaxed whitespace-pre-wrap">
                                {assignment.description || "No description provided."}
                            </p>
                        </div>

                        <div>
                            <div className="text-white/40 text-[11px] uppercase tracking-wider font-semibold">Specific Instructions</div>
                            <p className="text-xs text-white/80 mt-1 leading-relaxed whitespace-pre-wrap">
                                {assignment.instructions || "Submit your complete work as a single file."}
                            </p>
                        </div>

                        <div className="pt-2 border-t border-white/5 space-y-1.5 text-[11px] text-white/60">
                            <div>• Allowed formats: <span className="text-white font-mono">{assignment.allowedFileTypes}</span></div>
                            <div>• Max file size: <span className="text-white font-mono">{Math.round((assignment.maxFileSize || 10485760) / (1024 * 1024))} MB</span></div>
                        </div>
                    </div>
                </div>

                {/* Right Column: File Upload & Submission State */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Evaluated Result Banner (If published by teacher) */}
                    {evalData ? (
                        <div className="bg-gradient-to-br from-emerald-900/30 via-teal-900/20 to-transparent border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
                            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
                                <div className="flex items-center gap-2 text-emerald-300 font-bold text-base">
                                    <Award size={20} className="text-emerald-400" /> Evaluation Released
                                </div>
                                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-xl border border-emerald-500/30">
                                    Final Grade
                                </span>
                            </div>

                            <div className="flex items-center gap-6 bg-black/40 p-4 rounded-xl border border-white/10">
                                <div>
                                    <div className="text-white/40 text-[11px]">Final Score</div>
                                    <div className="text-3xl font-black text-emerald-400 font-display">
                                        {evalData.finalMarks} <span className="text-sm font-normal text-white/50">/ {assignment.maxMarks}</span>
                                    </div>
                                </div>
                                <div className="h-10 w-px bg-white/10" />
                                <div>
                                    <div className="text-white/40 text-[11px]">Percentage</div>
                                    <div className="text-2xl font-bold text-white font-mono">
                                        {Math.round(evalData.percentage || 0)}%
                                    </div>
                                </div>
                            </div>

                            {evalData.teacherFeedback && (
                                <div>
                                    <div className="text-xs font-semibold text-white/80 mb-1">Teacher Written Feedback</div>
                                    <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 text-xs text-white/90 leading-relaxed whitespace-pre-wrap">
                                        {evalData.teacherFeedback}
                                    </div>
                                </div>
                            )}

                            {evalData.aiFeedback && (
                                <div>
                                    <div className="text-xs font-semibold text-purple-300 mb-1 flex items-center gap-1.5">
                                        <Sparkles size={14} /> AI Analysis Summary
                                    </div>
                                    <div className="p-3.5 bg-purple-500/10 rounded-xl border border-purple-500/20 text-xs text-purple-200 leading-relaxed whitespace-pre-wrap">
                                        {evalData.aiFeedback}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : null}

                    {/* Submission Upload Dropzone Card */}
                    <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                            <h2 className="text-base font-bold text-white flex items-center gap-2">
                                <UploadCloud size={18} className="text-violet-400" /> Assignment Submission Panel
                            </h2>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-white/70">
                                Status: {submissionStatus}
                            </span>
                        </div>

                        {/* Existing Uploaded File Preview */}
                        {submissionData?.uploadedFileName && (
                            <div className="p-4 bg-violet-500/10 border border-violet-500/30 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-3 truncate">
                                    <div className="p-2 rounded-lg bg-violet-600/20 text-violet-300">
                                        <FileText size={20} />
                                    </div>
                                    <div className="truncate">
                                        <div className="text-xs font-bold text-white truncate">{submissionData.uploadedFileName}</div>
                                        <div className="text-[10px] text-white/50">
                                            Uploaded: {submissionData.uploadedAt ? new Date(submissionData.uploadedAt).toLocaleString() : "Recently"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <a
                                        href={getDownloadFileUrl(submissionData.storedFileName)}
                                        download
                                        className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-xs transition-all flex items-center gap-1"
                                    >
                                        <Download size={14} /> Download
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* File Selector Dropzone */}
                        {canUpload ? (
                            <div className="space-y-4">
                                <div className="border-2 border-dashed border-white/20 hover:border-violet-500/50 rounded-2xl p-8 text-center bg-white/[0.01] hover:bg-white/[0.03] transition-all relative">
                                    <input
                                        type="file"
                                        onChange={handleFileSelect}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <UploadCloud size={36} className="mx-auto text-violet-400 mb-2" />
                                    <div className="text-xs font-bold text-white">
                                        {selectedFile ? selectedFile.name : "Click or drag your assignment file here"}
                                    </div>
                                    <div className="text-[11px] text-white/40 mt-1">
                                        Supported: {assignment.allowedFileTypes} (Max {Math.round((assignment.maxFileSize || 10485760) / (1024 * 1024))} MB)
                                    </div>
                                </div>

                                {selectedFile && (
                                    <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10">
                                        <span className="text-xs text-white/80 truncate">{selectedFile.name}</span>
                                        <button
                                            onClick={handleUploadFile}
                                            disabled={uploading}
                                            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                                        >
                                            <UploadCloud size={14} /> {uploading ? "Uploading..." : "Save Draft File"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-xs text-white/50 flex items-center gap-2">
                                <Lock size={15} /> Submissions for this assignment are locked or deadline expired.
                            </div>
                        )}

                        {/* Final Submit Action */}
                        {submissionData?.uploadedFileName && !isLocked && (
                            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                                <div className="text-xs text-white/50">
                                    Ready to submit? Clicking final submit locks your file for grading.
                                </div>
                                <button
                                    onClick={handleFinalSubmit}
                                    disabled={submitting}
                                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition-all"
                                >
                                    <Send size={15} /> {submitting ? "Submitting..." : "Final Submit Assignment"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
