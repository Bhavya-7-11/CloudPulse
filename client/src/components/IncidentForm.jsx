import { useState } from "react";
import { Save, LoaderCircle, AlertCircle } from "lucide-react";

import Modal from "./Modal.jsx";

import {
  CATEGORIES,
  SEVERITIES,
  STATUSES,
} from "../utils/constants.js";

import {
  createIncident,
  updateIncident,
} from "../api/incidentApi.js";

import { getErrorMessage } from "../utils/getErrorMessage.js";

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-300";

export default function IncidentForm({
  incident,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(incident);

  const [form, setForm] = useState({
    title: incident?.title || "",
    description: incident?.description || "",
    service: incident?.service || "",
    category: incident?.category || "Application",
    severity: incident?.severity || "Medium",
    status: incident?.status || "Open",
    assignedTo: incident?.assignedTo || "",
    resolutionNotes: incident?.resolutionNotes || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (form.title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError(
        "Description must contain at least 10 characters."
      );
      return;
    }

    if (!form.service.trim()) {
      setError("Affected service is required.");
      return;
    }

    if (
      isEditing &&
      form.status === "Resolved" &&
      !form.resolutionNotes.trim()
    ) {
      setError(
        "Resolution notes are required when resolving an incident."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      service: form.service.trim(),
      category: form.category,
      severity: form.severity,
      assignedTo: form.assignedTo.trim(),
      resolutionNotes: form.resolutionNotes.trim(),
    };

    if (isEditing) {
      payload.status = form.status;
    }

    setSaving(true);

    try {
      const result = isEditing
        ? await updateIncident(incident._id, payload)
        : await createIncident(payload);

      onSuccess(
        result,
        isEditing
          ? "Incident updated successfully."
          : "Incident reported successfully."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit Incident" : "Report New Incident"}
      subtitle={
        isEditing
          ? "Update incident information and lifecycle status."
          : "Record an operational issue affecting a cloud service."
      }
      onClose={onClose}
      busy={saving}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        <div>
          <label htmlFor="title" className={labelClass}>
            Incident Title *
          </label>

          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Production database unavailable"
            minLength={3}
            maxLength={200}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description *
          </label>

          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the issue, symptoms and operational impact..."
            minLength={10}
            maxLength={5000}
            required
            rows={4}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="service" className={labelClass}>
            Affected Service *
          </label>

          <input
            id="service"
            name="service"
            value={form.service}
            onChange={handleChange}
            placeholder="e.g. MongoDB Production"
            maxLength={100}
            required
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className={labelClass}>
              Category *
            </label>

            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="severity" className={labelClass}>
              Severity *
            </label>

            <select
              id="severity"
              name="severity"
              value={form.severity}
              onChange={handleChange}
              className={inputClass}
            >
              {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>
                  {severity}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="assignedTo" className={labelClass}>
            Assigned To
          </label>

          <input
            id="assignedTo"
            name="assignedTo"
            value={form.assignedTo}
            onChange={handleChange}
            placeholder="e.g. Platform Engineering"
            maxLength={100}
            className={inputClass}
          />
        </div>

        {isEditing && (
          <>
            <div>
              <label htmlFor="status" className={labelClass}>
                Incident Status
              </label>

              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="resolutionNotes"
                className={labelClass}
              >
                Resolution Notes
                {form.status === "Resolved" ? " *" : ""}
              </label>

              <textarea
                id="resolutionNotes"
                name="resolutionNotes"
                value={form.resolutionNotes}
                onChange={handleChange}
                placeholder="Describe the root cause and actions taken..."
                maxLength={3000}
                required={form.status === "Resolved"}
                rows={4}
                className={inputClass}
              />
            </div>
          </>
        )}

        {!isEditing && (
          <p className="rounded-lg bg-cyan-500/5 p-3 text-xs text-cyan-400">
            New incidents automatically begin with Open status.
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Report Incident"}
          </button>
        </div>
      </form>
    </Modal>
  );
}