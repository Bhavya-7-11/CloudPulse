const styles = {
  Critical: "bg-red-500/10 text-red-400 border-red-500/20",
  High: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Low: "bg-blue-500/10 text-blue-400 border-blue-500/20",

  Open: "bg-red-500/10 text-red-400 border-red-500/20",
  Investigating:
    "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Resolved:
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export default function Badge({ value }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
        styles[value] ||
        "border-slate-700 bg-slate-800 text-slate-300"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}