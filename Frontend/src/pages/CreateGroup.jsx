import { useState } from "react";
import API from "../api/client";
import Spinner from "../components/Spinner";

export default function CreateGroup({ onDone }) {
  const [name, setName] = useState("");
  const [group, setGroup] = useState(null);
  const [memberName, setMemberName] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Create the group
  const handleCreateGroup = async () => {
    if (!name.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await API.post("/groups", { name });
      setGroup(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create group.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Create a user and add them to the group
  const handleAddMember = async () => {
    if (!memberName.trim()) return;
    setError("");
    setLoading(true);
    try {
      // Create user first, then add to group
      const userRes = await API.post("/users", { name: memberName.trim() });
      const user = userRes.data;

      await API.post(`/groups/${group.id}/members`, { user_id: user.id });

      setMembers((prev) => [...prev, user]);
      setMemberName("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add member.");
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    if (members.length === 0) {
      setError("Add at least one member before proceeding.");
      return;
    }
    onDone(group);
  };

  // ── Step 1: Name the group ──────────────────────────────────────────
  if (!group) {
    return (
      <div className="max-w-lg mx-auto mt-16 px-4">
        <h1 className="text-4xl font-bold mb-3">
          Start a <span className="text-indigo-500">Group</span>
        </h1>
        <p className="text-slate-400 mb-8">
          Create a shared space for your roommates or trip.
        </p>

        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 space-y-5">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <input
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
            placeholder="Group name (e.g. Goa Trip)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateGroup()}
          />

          <button
            onClick={handleCreateGroup}
            disabled={loading || !name.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 transition py-3 rounded-lg font-semibold flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Spinner /> : "Create Group →"}
          </button>
        </div>
      </div>
    );
  }

  // ── Step 2: Add members ─────────────────────────────────────────────
  return (
    <div className="max-w-lg mx-auto mt-16 px-4">
      <h1 className="text-4xl font-bold mb-3">
        Add <span className="text-indigo-500">Members</span>
      </h1>
      <p className="text-slate-400 mb-8">
        Group <span className="text-white font-medium">"{group.name}"</span>{" "}
        created! Now add your roommates or trip members.
      </p>

      <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 space-y-4">
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Added members list */}
        {members.length > 0 && (
          <div className="space-y-2 mb-2">
            {members.map((m, i) => (
              <div
                key={m.id}
                className="flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-lg"
              >
                <span className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                <span className="text-white text-sm">{m.name}</span>
              </div>
            ))}
          </div>
        )}

        {/* Add member input */}
        <div className="flex gap-2">
          <input
            className="flex-1 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
            placeholder="Member name"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddMember()}
          />
          <button
            onClick={handleAddMember}
            disabled={loading || !memberName.trim()}
            className="px-5 bg-slate-700 hover:bg-slate-600 transition rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Spinner /> : "+ Add"}
          </button>
        </div>

        {/* Proceed button */}
        <button
          onClick={handleDone}
          disabled={members.length === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 transition py-3 rounded-lg font-semibold flex justify-center items-center gap-2 disabled:opacity-50 mt-2"
        >
          Continue to Expenses →
        </button>
      </div>
    </div>
  );
}