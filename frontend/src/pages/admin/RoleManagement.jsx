import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldPlus,
  Shield,
  UserPlus,
  UserMinus,
  Search,
  Loader2,
  Plus,
  X,
  Check,
} from "lucide-react";
import { createRole, getAllRoles, assignRole, removeRole, getUserRoles } from "../../api/roles";

import Field from "../../api/Field";

function Banner({ tone = "error", children, onClose }) {
  const styles =
    tone === "error"
      ? "text-rose-300 bg-rose-500/10 border-rose-500/20"
      : "text-mint bg-mint/10 border-mint/20";
  return (
    <div className={`flex items-start justify-between gap-3 text-xs border px-3.5 py-2.5 rounded-lg ${styles}`}>
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} className="opacity-60 hover:opacity-100 shrink-0">
          <X size={13} />
        </button>
      )}
    </div>
  );
}

export default function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState("");

  // create role form
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState(null); // { tone, text }

  // assign / remove form
  const [targetEmail, setTargetEmail] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [assignMsg, setAssignMsg] = useState(null);

  // lookup panel
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const loadRoles = async () => {
    setRolesLoading(true);
    setRolesError("");
    try {
      const data = await getAllRoles();
      setRoles(data);
      if (!targetRole && data.length) setTargetRole(data[0].name);
    } catch (err) {
      setRolesError(errMsg(err, "Couldn't load roles."));
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errMsg = (err, fallback) => {
    if (!err.response) return "Can't reach the server. Make sure your .NET API is running.";
    return err.response?.data?.message || fallback;
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    setCreating(true);
    setCreateMsg(null);
    try {
      await createRole(newRoleName.trim(), newRoleDesc.trim() || null);
      setCreateMsg({ tone: "success", text: `Role "${newRoleName.trim()}" created.` });
      setNewRoleName("");
      setNewRoleDesc("");
      loadRoles();
    } catch (err) {
      setCreateMsg({ tone: "error", text: errMsg(err, "Couldn't create that role.") });
    } finally {
      setCreating(false);
    }
  };

  const refreshLookupIfMatches = (email, result) => {
    if (lookupEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
      setLookupResult(result);
    }
  };

  const handleAssign = async () => {
    if (!targetEmail.trim() || !targetRole) return;
    setAssigning(true);
    setAssignMsg(null);
    try {
      const result = await assignRole(targetEmail.trim(), targetRole);
      setAssignMsg({ tone: "success", text: `${result.email} now has the "${targetRole}" role.` });
      refreshLookupIfMatches(targetEmail, result);
    } catch (err) {
      setAssignMsg({ tone: "error", text: errMsg(err, "Couldn't assign that role.") });
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async () => {
    if (!targetEmail.trim() || !targetRole) return;
    setRemoving(true);
    setAssignMsg(null);
    try {
      const result = await removeRole(targetEmail.trim(), targetRole);
      setAssignMsg({ tone: "success", text: `"${targetRole}" removed from ${result.email}.` });
      refreshLookupIfMatches(targetEmail, result);
    } catch (err) {
      setAssignMsg({ tone: "error", text: errMsg(err, "Couldn't remove that role.") });
    } finally {
      setRemoving(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupEmail.trim()) return;
    setLookupLoading(true);
    setLookupError("");
    setLookupResult(null);
    try {
      const data = await getUserRoles(lookupEmail.trim());
      setLookupResult(data);
    } catch (err) {
      setLookupError(errMsg(err, "No user found with that email."));
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 mb-6"
        >
          <ArrowLeft size={13} /> Back to dashboard
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center shadow-glow shrink-0">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.25em] text-violet-400 uppercase">Admin</p>
            <h1 className="font-display text-2xl font-bold text-white">Role Management</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Create role */}
          <div className="bg-panel border border-white/10 rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white mb-4">
              <ShieldPlus size={17} className="text-violet-400" /> Create a role
            </h2>
            <form onSubmit={handleCreateRole} className="space-y-3">
              <Field
                placeholder="Role name (e.g. QuizManager)"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                required
              />
              <Field
                placeholder="Description (optional)"
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
              />
              {createMsg && (
                <Banner tone={createMsg.tone} onClose={() => setCreateMsg(null)}>
                  {createMsg.text}
                </Banner>
              )}
              <button
                type="submit"
                disabled={creating || !newRoleName.trim()}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Create role
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/5">
              <p className="text-[11px] text-white/35 mb-3 uppercase tracking-wider">
                All roles {!rolesLoading && `(${roles.length})`}
              </p>
              {rolesLoading ? (
                <Loader2 size={16} className="animate-spin text-white/30" />
              ) : rolesError ? (
                <Banner>{rolesError}</Banner>
              ) : roles.length === 0 ? (
                <p className="text-sm text-white/30">No roles yet. Create the first one above.</p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {roles.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-start justify-between gap-3 bg-white/[0.02] border border-white/5 rounded-lg px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm text-white font-medium">{r.name}</p>
                        {r.description && (
                          <p className="text-xs text-white/35 mt-0.5">{r.description}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Assign / remove + lookup */}
          <div className="space-y-6">
            <div className="bg-panel border border-white/10 rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white mb-4">
                <UserPlus size={17} className="text-violet-400" /> Assign / remove role
              </h2>
              <div className="space-y-3">
                <Field
                  type="email"
                  placeholder="user@college.edu"
                  value={targetEmail}
                  onChange={(e) => setTargetEmail(e.target.value)}
                />
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="field w-full rounded-xl px-3.5 py-3 text-sm bg-transparent text-white outline-none [&>option]:bg-panel"
                >
                  {roles.length === 0 && <option value="">No roles available</option>}
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>

                {assignMsg && (
                  <Banner tone={assignMsg.tone} onClose={() => setAssignMsg(null)}>
                    {assignMsg.text}
                  </Banner>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={handleAssign}
                    disabled={assigning || !targetEmail.trim() || !targetRole}
                    className="flex items-center justify-center gap-1.5 bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-sm font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {assigning ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                    Assign
                  </button>
                  <button
                    onClick={handleRemove}
                    disabled={removing || !targetEmail.trim() || !targetRole}
                    className="flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-sm font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {removing ? <Loader2 size={14} className="animate-spin" /> : <UserMinus size={14} />}
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-panel border border-white/10 rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white mb-4">
                <Search size={17} className="text-violet-400" /> Look up a user's roles
              </h2>
              <form onSubmit={handleLookup} className="flex gap-2.5">
                <div className="flex-1">
                  <Field
                    type="email"
                    placeholder="user@college.edu"
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading || !lookupEmail.trim()}
                  className="shrink-0 flex items-center justify-center w-11 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 text-white/60 hover:text-white transition-all disabled:opacity-50"
                >
                  {lookupLoading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
                </button>
              </form>

              {lookupError && (
                <div className="mt-3">
                  <Banner onClose={() => setLookupError("")}>{lookupError}</Banner>
                </div>
              )}

              {lookupResult && (
                <div className="mt-4 bg-white/[0.02] border border-white/5 rounded-xl p-4">
                  <p className="text-sm text-white font-medium">{lookupResult.name}</p>
                  <p className="text-xs text-white/35 mb-3">{lookupResult.email}</p>
                  {lookupResult.roles.length === 0 ? (
                    <p className="text-xs text-white/30">No roles assigned yet.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {lookupResult.roles.map((r) => (
                        <span
                          key={r}
                          className="flex items-center gap-1 text-xs text-mint bg-mint/10 border border-mint/20 px-2.5 py-1 rounded-full"
                        >
                          <Check size={11} /> {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
