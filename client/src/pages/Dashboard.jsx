import { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Layers3,
  RefreshCw,
  ArrowRight,
  Plus,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getDashboardStats } from "../api/dashboardApi.js";
import { getIncidents } from "../api/incidentApi.js";
import { getErrorMessage } from "../utils/getErrorMessage.js";
import {
  formatDate,
  formatDuration,
} from "../utils/formatters.js";

import StatCard from "../components/StatCard.jsx";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import ErrorState from "../components/ErrorState.jsx";

const severityColors = {
  Low: "#3b82f6",
  Medium: "#eab308",
  High: "#f97316",
  Critical: "#ef4444",
};

const statusColors = {
  Open: "#ef4444",
  Investigating: "#eab308",
  Resolved: "#10b981",
};

const tooltipStyle = {
  backgroundColor: "#111827",
  border: "1px solid #334155",
  borderRadius: "8px",
  color: "#e2e8f0",
};

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-800 bg-[#111827] p-5">
      <h2 className="font-semibold text-white">
        {title}
      </h2>

      <p className="mb-6 mt-1 text-xs text-slate-500">
        {subtitle}
      </p>

      {children}
    </section>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [statsData, incidentData] = await Promise.all([
          getDashboardStats(),
          getIncidents({ page: 1, limit: 5 }),
        ]);

        if (active) {
          setStats(statsData);
          setIncidents(incidentData.data);
          setLastUpdated(new Date());
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Operations intelligence
          </p>

          <h1 className="text-3xl font-bold text-white">
            Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor incidents and analyze operational health.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {lastUpdated && (
        <p className="text-xs text-slate-500">
          Last updated: {formatDate(lastUpdated)}
        </p>
      )}

      {loading && (
        <Loading message="Loading operational analytics..." />
      )}

      {!loading && error && (
        <ErrorState message={error} onRetry={refresh} />
      )}

      {!loading && !error && stats && (
        <>
          {/* Critical incident alert */}
          {stats.criticalActiveIncidents > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <AlertTriangle
                size={22}
                className="text-red-400"
              />

              <div className="flex-1">
                <p className="text-sm font-semibold text-red-400">
                  Critical incidents require attention
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {stats.criticalActiveIncidents} active critical
                  incident(s) need investigation.
                </p>
              </div>

              <Link
                to="/incidents?severity=Critical&active=true"
                className="flex items-center gap-2 text-sm font-medium text-red-400"
              >
                View incidents
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {/* KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Incidents"
              value={stats.totalIncidents}
              description="All recorded incidents"
              icon={Layers3}
              color="cyan"
            />

            <StatCard
              title="Active Incidents"
              value={stats.activeIncidents}
              description="Open and investigating"
              icon={Activity}
              color="amber"
            />

            <StatCard
              title="Critical Active"
              value={stats.criticalActiveIncidents}
              description="Requires immediate attention"
              icon={AlertTriangle}
              color="red"
            />

            <StatCard
              title="Resolved"
              value={stats.resolvedIncidents}
              description="Successfully resolved"
              icon={CheckCircle2}
              color="emerald"
            />

            <StatCard
              title="Mean Resolution Time"
              value={formatDuration(
                stats.meanResolutionTimeMinutes
              )}
              description="Currently resolved incidents"
              icon={Clock3}
              color="purple"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ChartCard
              title="Incidents by Severity"
              subtitle="Distribution across severity levels"
            >
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats.bySeverity}>
                  <CartesianGrid
                    stroke="#1e293b"
                    vertical={false}
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    tickLine={false}
                    fontSize={12}
                  />

                  <YAxis
                    stroke="#64748b"
                    allowDecimals={false}
                    fontSize={12}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: "#e2e8f0" }}
                    cursor={{ fill: "#1e293b" }}
                  />

                  <Bar
                    dataKey="count"
                    name="Incidents"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={65}
                  >
                    {stats.bySeverity.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={severityColors[entry.name]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Incident Status"
              subtitle="Current incident lifecycle distribution"
            >
              {stats.totalIncidents === 0 ? (
                <div className="flex h-70 items-center justify-center text-sm text-slate-500">
                  No incident data available
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={235}>
                    <PieChart>
                      <Pie
                        data={stats.byStatus}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {stats.byStatus.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={statusColors[entry.name]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={tooltipStyle}
                        itemStyle={{ color: "#e2e8f0" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="flex flex-wrap justify-center gap-5">
                    {stats.byStatus.map((entry) => (
                      <div
                        key={entry.name}
                        className="flex items-center gap-2 text-xs text-slate-400"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              statusColors[entry.name],
                          }}
                        />

                        {entry.name}: {entry.count}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </ChartCard>
          </div>

          {/* Category breakdown */}
          <ChartCard
            title="Incident Categories"
            subtitle="Affected infrastructure and application domains"
          >
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={stats.byCategory}
                layout="vertical"
                margin={{ left: 15, right: 20 }}
              >
                <CartesianGrid
                  stroke="#1e293b"
                  horizontal={false}
                  strokeDasharray="3 3"
                />

                <XAxis
                  type="number"
                  stroke="#64748b"
                  allowDecimals={false}
                  fontSize={12}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={85}
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "#e2e8f0" }}
                  cursor={{ fill: "#1e293b" }}
                />

                <Bar
                  dataKey="count"
                  name="Incidents"
                  fill="#06b6d4"
                  radius={[0, 5, 5, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Recent incidents */}
          <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="font-semibold text-white">
                  Recent Incidents
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest reported operational incidents
                </p>
              </div>

              <Link
                to="/incidents?create=true"
                className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <Plus size={17} />
                New Incident
              </Link>
            </div>

            {incidents.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No incidents have been reported.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-800 bg-slate-900/60 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Incident</th>
                      <th className="px-5 py-4">Severity</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Service</th>
                      <th className="px-5 py-4">Reported</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {incidents.map((incident) => (
                      <tr
                        key={incident._id}
                        className="hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-4 font-medium text-slate-200">
                          {incident.title}
                        </td>

                        <td className="px-5 py-4">
                          <Badge value={incident.severity} />
                        </td>

                        <td className="px-5 py-4">
                          <Badge value={incident.status} />
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {incident.service}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {formatDate(incident.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-slate-800 p-4 text-right">
              <Link
                to="/incidents"
                className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300"
              >
                View all incidents
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}