import { Home, ScrollText, Trophy, ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-dental-100">
      <div className="container px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {!isHome && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-dental-50 transition-colors text-dental-600"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dental-500 to-mint-500 flex items-center justify-center shadow-lg shadow-dental-200">
              <span className="text-white text-lg">🦷</span>
            </div>
            <div>
              <h1 className="font-display text-xl gradient-text font-bold">
                齿价智练
              </h1>
              <p className="text-xs text-slate-500">口腔诊所套餐定价练习</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1">
          <NavLink to="/" icon={<Home className="w-4 h-4" />} label="关卡" />
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${
        active
          ? "bg-dental-50 text-dental-700"
          : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

export { ScrollText, Trophy };
