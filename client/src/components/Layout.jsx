import { useEffect, useState } from "react";
import { Menu, Activity } from "lucide-react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar.jsx";
import { getSystemHealth } from "../api/dashboardApi.js";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [health, setHealth] = useState("checking");

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        const data = await getSystemHealth();

        if (active) {
          setHealth(
            data.status === "healthy" ? "online" : "offline"
          );
        }
      } catch {
        if (active) setHealth("offline");
      }
    };

    checkHealth();

    const interval = setInterval(checkHealth, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const healthStyles = {
    online: "bg-emerald-400",
    offline: "bg-red-400",
    checking: "bg-amber-400",
  };

  const healthLabels = {
    online: "API Online",
    offline: "API Unavailable",
    checking: "Checking connection",
  };

  return (
    <div className="min-h-screen bg-[#0b1120]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:ml-64">
        <header className="flex h-18 items-center justify-between border-b border-slate-800 bg-[#0d1424] px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="text-slate-400 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <Activity size={18} className="text-cyan-400" />

            <span className="text-sm font-medium text-slate-300">
              Cloud Operations
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-800 px-3 py-2 text-xs text-slate-300">
            <span
              className={`h-2 w-2 rounded-full ${healthStyles[health]}`}
            />

            {healthLabels[health]}
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}