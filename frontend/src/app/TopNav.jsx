import { Link, NavLink } from "react-router-dom";
import { BookOpen, Flame, Target } from "lucide-react";
import Logo from "@/components/ui/Logo";
import ProfileMenu from "@/app/ProfileMenu";
import { APP_NAME } from "@/constants";

const TABS = [
  { to: "/diary", label: "Diary", icon: BookOpen, testId: "nav-tab-diary" },
  { to: "/snr", label: "SNR", icon: Target, testId: "nav-tab-snr" },
  { to: "/habit", label: "Habit Tracker", icon: Flame, testId: "nav-tab-habit" },
];

export default function TopNav() {
  return (
    <header className="flex items-center justify-between gap-3 py-5 sm:py-7" data-testid="top-nav">
      <div className="flex min-w-0 items-center gap-4 sm:gap-8 lg:gap-12">
        <Link to="/diary" className="hidden items-center gap-3 sm:flex" aria-label={`${APP_NAME} home`} data-testid="nav-logo">
          <Logo className="h-8 w-8 text-brand-gold" />
          <span className="hidden text-sm font-semibold tracking-wide xl:block">{APP_NAME}</span>
        </Link>
        <nav className="flex items-center gap-0.5 sm:gap-2" aria-label="Sections">
          {TABS.map(({ to, label, icon: Icon, testId }) => (
            <NavLink
              key={to}
              to={to}
              data-testid={testId}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 rounded-xl px-2 py-2 text-[13px] transition-colors sm:gap-2 sm:px-3.5 sm:text-sm ${
                  isActive ? "text-text" : "text-text-secondary hover:text-text"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 transition-colors ${isActive ? "text-primary" : ""}`} />
                  <span className="whitespace-nowrap">{label}</span>
                  <span
                    className={`absolute inset-x-2 -bottom-1 h-px bg-text transition-opacity duration-300 sm:inset-x-3.5 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
      <ProfileMenu />
    </header>
  );
}
