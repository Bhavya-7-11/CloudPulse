import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Siren,
  CheckCircle2,
  X,
  AlertTriangle,
} from "lucide-react";

import { useSearchParams } from "react-router-dom";

import {
  getIncidents,
  getIncidentById,
  deleteIncident,
} from "../api/incidentApi.js";

import {
  CATEGORIES,
  SEVERITIES,
  STATUSES,
} from "../utils/constants.js";

import { getErrorMessage } from "../utils/getErrorMessage.js";
import { formatDate } from "../utils/formatters.js";

import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import ErrorState from "../components/ErrorState.jsx";
import IncidentForm from "../components/IncidentForm.jsx";
import IncidentDetails from "../components/IncidentDetails.jsx";
import Modal from "../components/Modal.jsx";

const selectClass =
  "rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-2.5 text-sm text-slate-300";

const PAGE_SIZE = 10;

export default function Incidents() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [incidents, setIncidents] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [severity, setSeverity] = useState(
    searchParams.get("severity") || ""
  );

  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  const [activeOnly, setActiveOnly] = useState(
    searchParams.get("active") === "true"
  );

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(
    searchParams.get("create") === "true"
  );

  const [editingIncident, setEditingIncident] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const refresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };
    useEffect(() => {
    let active = true;

    const loadIncidents = async () => {
      try {
        const params = {
          page,
          limit: PAGE_SIZE,
        };

        if (appliedSearch) params.search = appliedSearch;
        if (severity) params.severity = severity;
        if (status) params.status = status;
        if (category) params.category = category;

        if (activeOnly) {
          params.active = "true";
          delete params.status;
        }

        const response = await getIncidents(params);

        if (active) {
          setIncidents(response.data);
          setPagination(response.pagination);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadIncidents();

    return () => {
      active = false;
    };
  }, [
    appliedSearch,
    severity,
    status,
    category,
    activeOnly,
    page,
    refreshKey,
  ]);

  useEffect(() => {
    if (!notice) return;

    const timeout = setTimeout(() => setNotice(""), 5000);

    return () => clearTimeout(timeout);
  }, [notice]);

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
    refresh();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
    setPage(1);
    refresh();
  };

  const clearFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setSeverity("");
    setStatus("");
    setCategory("");
    setActiveOnly(false);
    setPage(1);
    setSearchParams({});
    refresh();
  };

  const openCreateForm = () => {
    setEditingIncident(null);
    setFormOpen(true);
  };

  const openEditForm = (incident) => {
    setSelectedIncident(null);
    setEditingIncident(incident);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingIncident(null);

    if (searchParams.has("create")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("create");
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleFormSuccess = (_incident, message) => {
    closeForm();
    setNotice(message);
    setActionError("");
    setPage(1);
    refresh();
  };

  const openDetails = async (id) => {
    setActionError("");

    try {
      const incident = await getIncidentById(id);
      setSelectedIncident(incident);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setActionError("");

    try {
      await deleteIncident(deleteTarget._id);

      setDeleteTarget(null);
      setNotice("Incident deleted successfully.");

      if (incidents.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      refresh();
    } catch (err) {
      setActionError(getErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };
    return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Incident Operations
          </p>

          <h1 className="text-3xl font-bold text-white">
            Incident Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Report, investigate and resolve operational incidents.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Plus size={19} />
          New Incident
        </button>
      </div>

      {/* Success message */}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          <CheckCircle2 size={20} />
          <span className="flex-1">{notice}</span>

          <button
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Action errors */}
      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertTriangle size={20} />
          <span className="flex-1">{actionError}</span>

          <button
            aria-label="Dismiss error"
            onClick={() => setActionError("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Search and filters */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-[#111827] p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-wrap gap-3"
        >
          <div className="relative min-w-48 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              aria-label="Search incidents"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search incidents, services or descriptions..."
              maxLength={100}
              className="w-full rounded-lg border border-slate-700 bg-[#0b1120] py-2.5 pl-10 pr-3 text-sm text-slate-200 placeholder:text-slate-500"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by severity"
            value={severity}
            onChange={(event) =>
              changeFilter(setSeverity, event.target.value)
            }
            className={selectClass}
          >
            <option value="">All Severities</option>

            {SEVERITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={status}
            disabled={activeOnly}
            onChange={(event) =>
              changeFilter(setStatus, event.target.value)
            }
            className={`${selectClass} disabled:opacity-50`}
          >
            <option value="">All Statuses</option>

            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) =>
              changeFilter(setCategory, event.target.value)
            }
            className={selectClass}
          >
            <option value="">All Categories</option>

            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(event) =>
                changeFilter(setActiveOnly, event.target.checked)
              }
              className="accent-cyan-500"
            />
            Active only
          </label>

          <button
            onClick={clearFilters}
            className="text-sm text-slate-400 hover:text-cyan-400"
          >
            Clear filters
          </button>

          <button
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh incidents"
            className="ml-auto rounded-lg border border-slate-700 p-2.5 text-slate-400 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </section>

      {loading && <Loading message="Loading incidents..." />}

      {!loading && error && (
        <ErrorState message={error} onRetry={refresh} />
      )}

      {!loading && !error && (
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
          <div className="flex items-center justify-between p-5">
            <h2 className="font-semibold text-white">
              Incident Records
            </h2>

            <span className="text-sm text-slate-500">
              {pagination.total} incident(s)
            </span>
          </div>

          {incidents.length === 0 ? (
            <div className="border-t border-slate-800 p-12 text-center">
              <Siren
                size={42}
                className="mx-auto mb-4 text-slate-600"
              />

              <h3 className="font-medium text-slate-300">
                No incidents found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your filters or report a new incident.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-slate-800 bg-slate-900/60 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Incident</th>
                    <th className="px-5 py-4">Severity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Assigned To</th>
                    <th className="px-5 py-4">Reported</th>
                    <th className="px-5 py-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {incidents.map((incident) => (
                    <tr
                      key={incident._id}
                      className="hover:bg-slate-800/30"
                    >
                      <td className="min-w-56 px-5 py-4">
                        <button
                          onClick={() => openDetails(incident._id)}
                          className="text-left font-medium text-slate-200 hover:text-cyan-400"
                        >
                          {incident.title}
                        </button>

                        <p className="mt-1 text-xs text-slate-500">
                          {incident.service} · {incident.category}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <Badge value={incident.severity} />
                      </td>

                      <td className="px-5 py-4">
                        <Badge value={incident.status} />
                      </td>

                      <td className="px-5 py-4 text-slate-400">
                        {incident.assignedTo || "Unassigned"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {formatDate(incident.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            title="View details"
                            aria-label="View incident details"
                            onClick={() =>
                              openDetails(incident._id)
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-cyan-400"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Edit incident"
                            aria-label="Edit incident"
                            onClick={() => openEditForm(incident)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-amber-400"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            title="Delete incident"
                            aria-label="Delete incident"
                            onClick={() => setDeleteTarget(incident)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 p-5">
            <p className="text-xs text-slate-500">
              Page {page} of {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => {
                  setPage((previous) => previous - 1);
                  refresh();
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setPage((previous) => previous + 1);
                  refresh();
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Create/edit form */}
      {formOpen && (
        <IncidentForm
          key={editingIncident?._id || "new"}
          incident={editingIncident}
          onClose={closeForm}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Details dialog */}
      {selectedIncident && (
        <IncidentDetails
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onEdit={openEditForm}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <Modal
          title="Delete Incident"
          subtitle="This action cannot be undone."
          onClose={() => setDeleteTarget(null)}
          busy={deleting}
        >
          <div className="flex gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <AlertTriangle
              size={24}
              className="shrink-0 text-red-400"
            />

            <p className="text-sm text-slate-300">
              Are you sure you want to permanently delete{" "}
              <strong>{deleteTarget.title}</strong>?
              Its activity history will also be removed.
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              disabled={deleting}
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete Incident"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}