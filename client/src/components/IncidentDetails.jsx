import {
  Clock3,
  Server,
  User,
  Tag,
  Activity,
  Pencil,
  CheckCircle2,
} from "lucide-react";

import PriorityBadge from "./PriorityBadge.jsx";
import { calculatePriority } from "../utils/priority.js";

import Modal from "./Modal.jsx";
import Badge from "./Badge.jsx";

import {
  formatDate,
  formatDuration,
} from "../utils/formatters.js";

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Icon size={15} />
        {label}
      </div>

      <p className="mt-2 break-words text-sm font-medium text-slate-200">
        {value || "Not assigned"}
      </p>
    </div>
  );
}

export default function IncidentDetails({
  incident,
  onClose,
  onEdit,
}) {
    const priority = calculatePriority(incident);
  const resolutionMinutes =
    incident.resolvedAt && incident.createdAt
      ? (
          new Date(incident.resolvedAt) -
          new Date(incident.createdAt)
        ) / 60000
      : null;

  const timeline = [...(incident.timeline || [])].reverse();

  return (
    <Modal
      title="Incident Details"
      subtitle={`Incident ID: ${incident._id}`}
      onClose={onClose}
    >
      <div className="space-y-6">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge value={incident.severity} />
            <Badge value={incident.status} />
            <PriorityBadge incident={incident} />
          </div>

          <h2 className="text-2xl font-bold text-white">
            {incident.title}
          </h2>

          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-400">
            {incident.description}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <DetailItem
            label="Affected Service"
            value={incident.service}
            icon={Server}
          />

          <DetailItem
            label="Category"
            value={incident.category}
            icon={Tag}
          />

          <DetailItem
            label="Assigned To"
            value={incident.assignedTo}
            icon={User}
          />

          <DetailItem
            label="Reported At"
            value={formatDate(incident.createdAt)}
            icon={Clock3}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(incident.updatedAt)}
            icon={Activity}
          />

          <DetailItem
            label="Resolution Time"
            value={formatDuration(resolutionMinutes)}
            icon={CheckCircle2}
          />
        </div>

        {incident.resolutionNotes && (
          <section className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <h3 className="text-sm font-semibold text-emerald-400">
              Resolution Notes
            </h3>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">
              {incident.resolutionNotes}
            </p>
          </section>
        )}
        <section className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
        <h3 className="text-sm font-semibold text-cyan-400">
            Priority Assessment
        </h3>

        <p className="mt-2 text-sm text-slate-300">
            Priority score: {priority.score}
        </p>

        <p className="mt-1 text-xs text-slate-500">
            Rule-based assessment using severity, status,
            ownership and incident age.
        </p>

        <ul className="mt-3 space-y-2">
            {priority.reasons.map((reason) => (
            <li
                key={reason}
                className="flex items-center gap-2 text-sm text-slate-400"
            >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                {reason}
            </li>
            ))}
        </ul>
        </section>
        {/* Priority Assessment */}
<div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
  <div className="flex items-center justify-between gap-3">
    <h3 className="text-sm font-semibold text-slate-200">
      Priority Assessment
    </h3>

    <PriorityBadge incident={incident} />
  </div>

  <p className="mt-3 text-3xl font-bold text-white">
    {priority.score}
    <span className="ml-2 text-sm font-normal text-slate-400">
      priority points
    </span>
  </p>

  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
    Contributing Factors
  </p>

  <ul className="mt-2 space-y-2">
    {priority.reasons.map((reason, index) => (
      <li
        key={index}
        className="flex items-center gap-2 text-sm text-slate-300"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        {reason}
      </li>
    ))}
  </ul>

  <p className="mt-4 text-xs text-slate-500">
    Priority is calculated using severity, incident status,
    assignment and incident age.
  </p>
</div>
                <section>
          <div className="mb-5 flex items-center gap-2">
            <Activity size={19} className="text-cyan-400" />

            <h3 className="font-semibold text-white">
              Activity Timeline
            </h3>
          </div>

          {timeline.length === 0 ? (
            <p className="text-sm text-slate-500">
              No activity recorded.
            </p>
          ) : (
            <div className="ml-2 border-l border-slate-700 pl-6">
              {timeline.map((event, index) => (
                <div
                  key={`${event.timestamp}-${index}`}
                  className="relative pb-6 last:pb-0"
                >
                  <span
                    className={`absolute -left-[29px] top-1.5 h-3 w-3 rounded-full border-2 border-[#111827] ${
                      event.action === "Created"
                        ? "bg-cyan-400"
                        : event.action === "Status Changed"
                          ? "bg-amber-400"
                          : "bg-purple-400"
                    }`}
                  />

                  <p className="text-sm font-medium text-slate-200">
                    {event.action}
                  </p>

                  <p className="mt-1 break-words text-sm text-slate-400">
                    {event.message}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(event.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>

          <button
            onClick={() => onEdit(incident)}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Pencil size={16} />
            Edit Incident
          </button>
        </div>
      </div>
    </Modal>
  );
}