import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "@clerk/react";
import { BookMarked, ChevronDown, ChevronRight, History, UserRound, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";

const ITEMS = [
  { to: "/profile", label: "Profile view", icon: UserRound, testId: "profile-menu-profile" },
  { to: "/archive/diary", label: "Diary archives", icon: BookMarked, testId: "profile-menu-diary-archive" },
  { to: "/archive/snr", label: "SNR archives", icon: History, testId: "profile-menu-snr-archive" },
];

function MenuLinks({ onPick, large, prefix }) {
  return ITEMS.map(({ to, label, icon: Icon, testId }) => (
    <Link
      key={to}
      to={to}
      role="menuitem"
      onClick={onPick}
      data-testid={`${prefix}${testId}`}
      className={`flex items-center gap-3 rounded-xl text-text transition-colors hover:bg-surface-elevated ${
        large ? "border border-border bg-surface px-5 py-5 text-base" : "px-3 py-2.5 text-sm"
      }`}
    >
      <Icon className="h-4 w-4 text-primary" />
      <span className="flex-1">{label}</span>
      {large && <ChevronRight className="h-4 w-4 text-text-secondary" />}
    </Link>
  ));
}

export default function ProfileMenu() {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "You";
  const close = () => setOpen(false);

  useEffect(close, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && close();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
        data-testid="profile-menu-trigger"
        className="flex items-center gap-3 rounded-full border border-border bg-surface p-1 transition-colors hover:bg-surface-elevated sm:rounded-2xl sm:pr-4"
      >
        <Avatar src={user?.imageUrl} name={name} size="sm" />
        <span className="hidden max-w-[160px] truncate text-sm sm:block" data-testid="profile-menu-name">{name}</span>
        <ChevronDown className={`hidden h-4 w-4 text-text-secondary transition-transform sm:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div role="menu" data-testid="profile-dropdown" className="glass animate-pop-in absolute right-0 z-40 mt-2 hidden w-64 rounded-2xl p-2 sm:block">
            <MenuLinks onPick={close} prefix="" />
          </div>
          <div data-testid="profile-overlay-mobile" className="animate-fade-in fixed inset-0 z-50 flex flex-col bg-background px-5 py-6 sm:hidden">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar src={user?.imageUrl} name={name} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{name}</p>
                  <p className="truncate text-xs text-text-secondary">{user?.primaryEmailAddress?.emailAddress}</p>
                </div>
              </div>
              <button onClick={close} aria-label="Close profile menu" data-testid="profile-overlay-close" className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div role="menu" className="flex flex-col gap-3">
              <MenuLinks onPick={close} large prefix="mobile-" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
