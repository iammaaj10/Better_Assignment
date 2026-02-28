export default function Card({ children }) {
  return (
    <div className="bg-slate-800 p-6 rounded-2xl shadow-md border border-slate-700">
      {children}
    </div>
  );
}