import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Plus, Search, Filter, Edit3, Trash2, Eye, FileText, Calendar, Clock,
    CheckCircle, Award, BarChart2, Shield, AlertCircle, RefreshCw, Layers
} from "lucide-react";
import {
    getAdminAssignments, createAssignment, updateAssignment, deleteAssignment
} from "../../api/assignment";

export default function AdminAssignmentGrid() {
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAssignment, setEditingAssignment] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        subject: "",
        instructions: "",
        maxMarks: 100,
        deadline: "",
        allowedFileTypes: "PDF,DOC,DOCX,ZIP,PPT,PPTX",
        maxFileSizeMB: 10,
        status: "ACTIVE",
        allowLateSubmission: false,
        allowResubmission: false
    });
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        loadAssignments();
    }, [searchQuery, statusFilter, subjectFilter]);

    const loadAssignments = async () => {
        setLoading(true);
        try {
            const params = {};
            if (searchQuery) params.search = searchQuery;
            if (statusFilter) params.status = statusFilter;
            if (subjectFilter) params.subject = subjectFilter;

            const res = await getAdminAssignments(params);
            setAssignments(res.data || []);
        } catch (err) {
            console.error("Failed to load assignments:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreateModal = () => {
        setEditingAssignment(null);
        setFormData({
            title: "",
            description: "",
            subject: "",
            instructions: "",
            maxMarks: 100,
            deadline: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
            allowedFileTypes: "PDF,DOC,DOCX,ZIP,PPT,PPTX",
            maxFileSizeMB: 10,
            status: "ACTIVE",
            allowLateSubmission: false,
            allowResubmission: false
        });
        setErrorMsg("");
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (ass) => {
        setEditingAssignment(ass);
        setFormData({
            title: ass.title || "",
            description: ass.description || "",
            subject: ass.subject || "",
            instructions: ass.instructions || "",
            maxMarks: ass.maxMarks || 100,
            deadline: ass.deadline ? new Date(ass.deadline).toISOString().slice(0, 16) : "",
            allowedFileTypes: ass.allowedFileTypes || "PDF,DOC,DOCX,ZIP,PPT,PPTX",
            maxFileSizeMB: ass.maxFileSize ? Math.round(ass.maxFileSize / (1024 * 1024)) : 10,
            status: ass.status || "ACTIVE",
            allowLateSubmission: ass.allowLateSubmission || false,
            allowResubmission: ass.allowResubmission || false
        });
        setErrorMsg("");
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this assignment?")) return;
        try {
            await deleteAssignment(id);
            setAssignments(prev => prev.filter(a => a.assignmentId !== id));
        } catch (err) {
            alert("Failed to delete assignment: " + (err.response?.data?.message || err.message));
        }
    };

    const handleSubmitModal = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.deadline) {
            setErrorMsg("Title and Deadline are required fields.");
            return;
        }

        setSubmitting(true);
        setErrorMsg("");

        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                subject: formData.subject,
                instructions: formData.instructions,
                maxMarks: parseFloat(formData.maxMarks),
                deadline: formData.deadline,
                allowedFileTypes: formData.allowedFileTypes,
                maxFileSize: parseInt(formData.maxFileSizeMB) * 1024 * 1024,
                status: formData.status,
                allowLateSubmission: formData.allowLateSubmission,
                allowResubmission: formData.allowResubmission
            };

            if (editingAssignment) {
                await updateAssignment(editingAssignment.assignmentId, payload);
            } else {
                await createAssignment(payload);
            }

            setIsModalOpen(false);
            loadAssignments();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to save assignment.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#09070F] text-white p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
                <div>
                    <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold tracking-wide uppercase mb-1">
                        <Shield size={16} /> Admin Portal
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight font-display">Assignment Management</h1>
                    <p className="text-white/50 text-sm mt-1">
                        Create, track, evaluate, and manage assignments with Gemini AI support.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/admin/assignments/submissions"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold transition-all"
                    >
                        <Eye size={15} /> Submissions Portal
                    </Link>
                    <Link
                        to="/admin/assignments/reports"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold transition-all"
                    >
                        <BarChart2 size={15} /> Analytics & Reports
                    </Link>
                    <Link
                        to="/admin/assignments/leaderboard"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all"
                    >
                        <Award size={15} /> Leaderboard
                    </Link>
                    <button
                        onClick={handleOpenCreateModal}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-violet-900/30 transition-all"
                    >
                        <Plus size={16} /> Create Assignment
                    </button>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3.5 top-3 text-white/40" size={16} />
                    <input
                        type="text"
                        placeholder="Search by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Filter subject..."
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-violet-500"
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-[#120F23] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                        <option value="">All Statuses</option>
                        <option value="ACTIVE">Active Only</option>
                        <option value="INACTIVE">Inactive Only</option>
                    </select>

                    <button
                        onClick={loadAssignments}
                        className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>
            </div>

            {/* Assignments Grid */}
            {loading ? (
                <div className="text-center py-20 text-white/50 text-sm">Loading assignments...</div>
            ) : assignments.length === 0 ? (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <FileText size={40} className="mx-auto text-white/20 mb-3" />
                    <h3 className="text-lg font-semibold text-white/70">No Assignments Found</h3>
                    <p className="text-xs text-white/40 mt-1">Get started by creating your first assignment.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assignments.map((ass) => (
                        <div
                            key={ass.assignmentId}
                            className="bg-white/[0.02] border border-white/10 hover:border-violet-500/40 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 shadow-xl relative group"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-400 border border-violet-500/20">
                                        {ass.subject || "General"}
                                    </span>
                                    <span
                                        className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md border ${
                                            ass.status === "ACTIVE"
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                        }`}
                                    >
                                        {ass.status}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                                    {ass.title}
                                </h3>

                                <p className="text-xs text-white/50 mt-2 line-clamp-2 leading-relaxed">
                                    {ass.description || "No description provided."}
                                </p>

                                <div className="mt-4 pt-4 border-t border-white/5 space-y-2 text-xs text-white/60">
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-1.5 text-white/40">
                                            <Award size={13} /> Max Marks:
                                        </span>
                                        <span className="font-semibold text-white">{ass.maxMarks} pts</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-1.5 text-white/40">
                                            <Calendar size={13} /> Deadline:
                                        </span>
                                        <span className="font-semibold text-violet-300">
                                            {ass.deadline ? new Date(ass.deadline).toLocaleString() : "N/A"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-1.5 text-white/40">
                                            <Layers size={13} /> Allowed Files:
                                        </span>
                                        <span className="text-[11px] bg-white/5 px-2 py-0.5 rounded text-white/80">
                                            {ass.allowedFileTypes}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                                <button
                                    onClick={() => navigate(`/admin/assignments/submissions?assignmentId=${ass.assignmentId}`)}
                                    className="flex-1 text-center py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold transition-all text-white/80 hover:text-white"
                                >
                                    Submissions
                                </button>
                                <button
                                    onClick={() => handleOpenEditModal(ass)}
                                    className="p-2 bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 rounded-xl border border-violet-500/20 transition-all"
                                >
                                    <Edit3 size={15} />
                                </button>
                                <button
                                    onClick={() => handleDelete(ass.assignmentId)}
                                    className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/20 transition-all"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#120F23] border border-white/15 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
                        <h2 className="text-xl font-bold text-white mb-4">
                            {editingAssignment ? "Edit Assignment" : "Create New Assignment"}
                        </h2>

                        {errorMsg && (
                            <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                                <AlertCircle size={15} /> {errorMsg}
                            </div>
                        )}

                        <form onSubmit={handleSubmitModal} className="space-y-4 text-xs">
                            <div>
                                <label className="block text-white/70 font-semibold mb-1">Assignment Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    placeholder="e.g. Distributed System Design Assignment"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Subject / Category</label>
                                    <input
                                        type="text"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                        placeholder="e.g. Computer Science"
                                    />
                                </div>
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Maximum Marks *</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formData.maxMarks}
                                        onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-white/70 font-semibold mb-1">Description</label>
                                <textarea
                                    rows={2}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    placeholder="Brief summary of assignment goals..."
                                />
                            </div>

                            <div>
                                <label className="block text-white/70 font-semibold mb-1">Instructions / Questions / Rubric</label>
                                <textarea
                                    rows={4}
                                    value={formData.instructions}
                                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    placeholder="Detailed questions, submission criteria, or step-by-step instructions..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Submission Deadline *</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Allowed File Types</label>
                                    <input
                                        type="text"
                                        value={formData.allowedFileTypes}
                                        onChange={(e) => setFormData({ ...formData, allowedFileTypes: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                        placeholder="PDF,DOC,DOCX,ZIP,PPT,PPTX"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Max File Size (MB)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={formData.maxFileSizeMB}
                                        onChange={(e) => setFormData({ ...formData, maxFileSizeMB: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-white/70 font-semibold mb-1">Visibility Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full bg-[#1A1633] border border-white/10 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
                                    >
                                        <option value="ACTIVE">ACTIVE (Visible to Students)</option>
                                        <option value="INACTIVE">INACTIVE (Hidden)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center gap-6 pt-2">
                                <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.allowLateSubmission}
                                        onChange={(e) => setFormData({ ...formData, allowLateSubmission: e.target.checked })}
                                        className="rounded border-white/20 text-violet-600 focus:ring-violet-500"
                                    />
                                    Allow Late Submission
                                </label>
                                <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.allowResubmission}
                                        onChange={(e) => setFormData({ ...formData, allowResubmission: e.target.checked })}
                                        className="rounded border-white/20 text-violet-600 focus:ring-violet-500"
                                    />
                                    Allow File Resubmission
                                </label>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all"
                                >
                                    {submitting ? "Saving..." : editingAssignment ? "Update Assignment" : "Publish Assignment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
