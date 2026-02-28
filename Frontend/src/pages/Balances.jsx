import { useState } from "react";
import API from "../api/client";
import Spinner from "../components/Spinner";

export default function Balances({ group, onBack, onReset }) {
  const [balances, setBalances] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [memberNames, setMemberNames] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Convert raw balances into minimal "who pays whom" settlements
  const calculateSettlements = (balanceMap) => {
    // Build list of {id, amount} sorted: creditors (positive) and debtors (negative)
    const people = Object.entries(balanceMap).map(([id, amt]) => ({
      id,
      amt: parseFloat(amt),
    }));

    const creditors = people.filter((p) => p.amt > 0.01).sort((a, b) => b.amt - a.amt);
    const debtors = people.filter((p) => p.amt < -0.01).sort((a, b) => a.amt - b.amt);

    const result = [];
    let i = 0, j = 0;

    while (i < creditors.length && j < debtors.length) {
      const credit = creditors[i];
      const debt = debtors[j];
      const amount = Math.min(credit.amt, -debt.amt);

      result.push({
        from: debt.id,
        to: credit.id,
        amount: amount.toFixed(2),
      });

      credit.amt -= amount;
      debt.amt += amount;

      if (Math.abs(credit.amt) < 0.01) i++;
      if (Math.abs(debt.amt) < 0.01) j++;
    }

    return result;
  };

  const fetchBalances = async () => {
    setError("");
    setLoading(true);
    try {
      // Fetch balances and member names in parallel
      const [balRes, membersRes] = await Promise.all([
        API.get(`/groups/${group.id}/balances`),
        API.get(`/groups/${group.id}/members`),
      ]);

      const balanceMap = balRes.data;

      // Map user_id → name for display
      const nameMap = {};
      membersRes.data.forEach((m) => {
        nameMap[m.user_id] = m.name;
      });

      setMemberNames(nameMap);
      setBalances(balanceMap);
      setSettlements(calculateSettlements(balanceMap));
    } catch (err) {
      setError("Failed to fetch balances. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getName = (id) => memberNames[id] ?? `User #${id}`;

  return (
    <div className="max-w-lg mx-auto mt-16 px-4">
      <h1 className="text-4xl font-bold mb-3">
        Split <span className="text-indigo-500">Summary</span>
      </h1>
      <p className="text-slate-400 mb-8">
        Group:{" "}
        <span className="text-white font-medium">{group.name}</span>
      </p>

      <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 space-y-6">
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          onClick={fetchBalances}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition py-3 rounded-lg font-semibold flex justify-center items-center gap-2"
        >
          {loading ? <Spinner /> : "Calculate Split"}
        </button>

        {balances && (
          <>
            {/* ── Who owes whom ── */}
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-widest mb-3">
                Settlements
              </p>

              {settlements.length === 0 ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-lg text-sm text-center">
                  ✓ Everyone is settled up!
                </div>
              ) : (
                <div className="space-y-3">
                  {settlements.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-slate-800 px-4 py-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-rose-400 font-medium">
                          {getName(s.from)}
                        </span>
                        <span className="text-slate-500">→ pays →</span>
                        <span className="text-emerald-400 font-medium">
                          {getName(s.to)}
                        </span>
                      </div>
                      <span className="text-white font-mono font-semibold">
                        ₹{s.amount}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Individual balances breakdown ── */}
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-widest mb-3">
                Individual Balances
              </p>
              <div className="space-y-2">
                {Object.entries(balances).map(([userId, bal]) => (
                  <div
                    key={userId}
                    className="flex justify-between items-center bg-slate-800 px-4 py-3 rounded-lg"
                  >
                    <div>
                      <p className="text-white text-sm font-medium">
                        {getName(userId)}
                      </p>
                      <p className="text-slate-500 text-xs">
                        {parseFloat(bal) >= 0
                          ? "gets back"
                          : "needs to pay"}
                      </p>
                    </div>
                    <span
                      className={`font-mono font-semibold ${
                        parseFloat(bal) >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {parseFloat(bal) >= 0 ? "+" : ""}₹
                      {Math.abs(parseFloat(bal)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex justify-between pt-2">
          <button
            onClick={onBack}
            className="text-slate-400 hover:text-white transition"
          >
            ← Back
          </button>
          <button
            onClick={onReset}
            className="text-rose-400 hover:underline transition"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}