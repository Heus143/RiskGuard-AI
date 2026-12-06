
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
  Shield,
  Database,
  History,
  FileText,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";


const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/risks", "Risk Register", ClipboardList],
  ["/controls", "Internal Controls", Shield],
  ["/data-quality", "Data Quality", Database],
  ["/audit", "Audit Logs", History],
  ["/reports", "Reports", FileText],
];


export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();


  // Handle logout
  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };


  return (
    <div className="shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <ShieldCheck size={27} />
          <span>
            RiskGuard <b>AI</b>
          </span>
        </div>


        <div className="nav-label">
          WORKSPACE
        </div>


        {/* NAVIGATION LINKS */}
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>


        {/* SIDEBAR BOTTOM */}
        <div className="side-bottom">

          <div className="user-mini">

            <div className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <b>{user?.name || "User"}</b>
              <small>{user?.role || "Analyst"}</small>
            </div>

          </div>


          <button
            type="button"
            className="logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>

        </div>

      </aside>


      {/* MAIN CONTENT */}
      <main className="main">

        <header className="topbar">

          <div>
            <span className="eyebrow">
              RISK & COMPLIANCE WORKSPACE
            </span>

            <h2>Enterprise Risk Overview</h2>
          </div>


          <span className="status-pill">
            ● System active
          </span>

        </header>


        {/* PAGE CONTENT */}
        <div className="content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
