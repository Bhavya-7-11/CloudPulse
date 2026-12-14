import { LoaderCircle } from "lucide-react";

export default function Loading({
  message = "Loading data...",
}) {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-4"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-cyan-400"
      />

      <p className="text-sm text-slate-400">
        {message}
      </p>
    </div>
  );
}