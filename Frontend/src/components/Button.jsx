export default function Button({ children, onClick, variant = "primary" }) {
  const base =
    "px-4 py-2 rounded-lg font-semibold transition-all duration-200";

  const styles =
    variant === "primary"
      ? "bg-blue-600 hover:bg-blue-700 text-white"
      : "bg-slate-700 hover:bg-slate-600 text-white";

  return (
    <button onClick={onClick} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}