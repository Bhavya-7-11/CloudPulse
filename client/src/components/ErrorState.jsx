import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center"
    >
      <AlertTriangle
        size={32}
        className="mx-auto mb-4 text-red-400"
      />

      <h3 className="font-semibold text-white">
        Unable to load data
      </h3>

      <p className="mt-2 text-sm text-slate-400">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mx-auto mt-5 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      )}
    </div>
  );
}