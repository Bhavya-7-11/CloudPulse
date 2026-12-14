import { Zap } from "lucide-react";
import { calculatePriority } from "../utils/priority.js";

const styles = {
  Urgent: "bg-red-500/10 text-red-400",
  Elevated: "bg-orange-500/10 text-orange-400",
  Routine: "bg-blue-500/10 text-blue-400",
  Resolved: "bg-emerald-500/10 text-emerald-400",
};

export default function PriorityBadge({ incident }) {
  const priority = calculatePriority(incident);

  return (
    <span
      title={priority.reasons.join(" • ")}
      className={`inline-flex items-center gap-1.5
      whitespace-nowrap rounded-lg px-2.5 py-1
      text-xs font-semibold ${styles[priority.level]}`}
    >
      <Zap size={13} />

      {priority.level}

      {priority.score > 0 && (
        <span className="opacity-70">
          {priority.score}
        </span>
      )}
    </span>
  );
}