import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Briefcase, 
  CheckSquare, 
  LogOut, 
  Bell, 
  Settings 
} from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const navLinkClass = (path: string) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
      location.pathname === path
        ? "bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100"
        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-8 py-4">
        
        {/* Left: Branding */}
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => navigate("/")}
        >
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-105 transition-transform">
            <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-800">
            Task<span className="text-blue-600">Flow</span>
          </span>
        </div>

        {/* Center: Main Navigation */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100/50 p-1 rounded-2xl border border-slate-100">
          <Link to="/" className={navLinkClass("/")}>
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          <Link to="/projects" className={navLinkClass("/projects")}>
            <Briefcase size={18} />
            Projects
          </Link>

          <Link to="/tasks" className={navLinkClass("/tasks")}>
            <CheckSquare size={18} />
            Tasks
          </Link>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-4">
          
          {/* Utility Icons */}
          <div className="hidden sm:flex items-center gap-2 border-r border-slate-200 pr-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition">
              <Bell size={20} />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition">
              <Settings size={20} />
            </button>
          </div>

          {/* Profile Section */}
          <div className="flex items-center gap-3 pl-2">
            {user ? (
              <>
                <div className="hidden lg:block text-right">
                  <p className="text-sm font-bold text-slate-800 leading-none">
                    {user.name}
                  </p>
                  <p className="text-[11px] font-medium text-blue-500 uppercase tracking-wider mt-1">
                    {user.role || "Pro Member"}
                  </p>
                </div>

                <div className="relative group cursor-pointer">
                  <div className="w-10 h-10 rounded-full ring-2 ring-white shadow-md bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold text-sm">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
              </>
            ) : (
              <span className="text-sm font-medium text-slate-400">Guest</span>
            )}

            <button
              onClick={logout}
              className="ml-2 p-2.5 rounded-xl bg-slate-900 text-white hover:bg-red-600 transition-colors duration-300 shadow-lg shadow-slate-200"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}