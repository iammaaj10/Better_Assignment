import { useState, useEffect } from "react";
import API from "../api/client";
import Spinner from "../components/Spinner";

export default function AddExpense({ group, onDone, onBack }) {
  const [members, setMembers] = useState([]);
  const [paidBy, setPaidBy] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingMembers, setFetchingMembers] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch group members on mount so user can select from a dropdown
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await API.get(`/groups/${group.id}/members`);
        setMembers(res.data);
      } catch (err) {
        setError("Failed to load group members.");
      } finally {
        setFetchingMembers(false);
      }
    };
    fetchMembers();
  }, [group.id]);

  const handle = async () => {
    setError("");
    setSuccess("");

    if (!paidBy) return setError("Please select who paid.");
    
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0)
      return setError("Please enter a valid positive amount.");

    setLoading(true);
    try {
      const res = await API.post("/expenses", {
        group_id: group.id,
        paid_by: parseInt(paidBy),
        amount: parsedAmount,
        description: description.trim() || null,
      });

      // Add to local list for immediate feedback
      setExpenses((prev) => [...prev, res.data]);
      setSuccess(`Expense of ₹${parsedAmount.toFixed(2)} added!`);
      setPaidBy("");
      setAmount("");
      setDescription("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add expense. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-16 px-4">
      <h1 className="text-4xl font-bold mb-3">
        Log <span className="text-indigo-500">Expenses</span>
      </h1>
      <p className="text-slate-400 mb-8">
        Group: <span className="text-white font-medium">{group.name}</span>
      </p>

      <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 space-y-4">

        {/* Error / Success banners */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-lg text-sm">
            ✓ {success}
          </div>
        )}

        {/* Paid By — dropdown instead of raw text input */}
        {fetchingMembers ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Spinner /> Loading members...
          </div>
        ) : members.length === 0 ? (
          <p className="text-rose-400 text-sm">
            No members in this group. Add members before logging expenses.
          </p>
        ) : (
          <select
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
          >
            <option value="">Who paid?</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.name ?? `User #${m.user_id}`}
              </option>
            ))}
          </select>
        )}

        <input
          type="number"
          min="0.01"
          step="0.01"
          className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
          placeholder="Amount (₹)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <input
          className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          onClick={handle}
          disabled={loading || fetchingMembers || members.length === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition py-3 rounded-lg font-semibold flex justify-center items-center gap-2"
        >
          {loading ? <Spinner /> : "Add Expense"}
        </button>
      </div>

      {/* Live expense list added this session */}
      {expenses.length > 0 && (
        <div className="mt-6 space-y-2">
          <p className="text-slate-400 text-sm mb-2">Added this session:</p>
          {expenses.map((exp, i) => (
            <div
              key={i}
              className="flex justify-between items-center bg-slate-900 border border-slate-800 px-4 py-3 rounded-lg"
            >
              <span className="text-slate-300 text-sm">
                {exp.description || "No description"} — User #{exp.paid_by}
              </span>
              <span className="text-emerald-400 font-mono text-sm">
                ₹{Number(exp.amount).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button onClick={onBack} className="text-slate-400 hover:text-white transition">
          ← Back
        </button>
        <button onClick={onDone} className="text-indigo-400 hover:underline">
          View Balances →
        </button>
      </div>
    </div>
  );
}