import {
  Activity,
  LayoutDashboard,
  Siren,
  Cloud,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Incidents",
    path: "/incidents",
    icon: Siren,
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col
        border-r border-slate-800 bg-[#0d1424] transition-transform
        lg:translate-x-0
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 p-6">
          <div className="rounded-xl bg-cyan-500/10 p-3">
            <Activity className="text-cyan-400" size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              Cloud<span className="text-cyan-400">Pulse</span>
            </h1>

            <p className="text-xs text-slate-500">
              Operations Center
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="ml-auto lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-slate-500">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <div className="flex items-center gap-3">
            <Cloud size={22} className="text-slate-400" />

            <div>
              <p className="text-sm font-medium text-slate-300">
                Local Workspace
              </p>

              <p className="text-xs text-slate-500">
                CloudPulse v1.0
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}