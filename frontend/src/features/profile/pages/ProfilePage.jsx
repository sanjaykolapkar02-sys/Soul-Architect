import { useClerk } from "@clerk/react";
import { BookOpen, Compass, LogOut, Settings, Target, Trophy } from "lucide-react";
import { useOnboarding } from "@/features/onboarding/OnboardingProvider";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Notice from "@/components/ui/Notice";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import { useCurrentUser } from "@/contexts/AuthContext";
import { useResource } from "@/hooks/useResource";
import { useData } from "@/lib/data";

function Stat({ icon: Icon, label, value, testId }) {
  return (
    <Card className="flex min-h-[130px] flex-col justify-between p-6" data-testid={testId}>
      <div className="flex items-center justify-between text-sm">
        {label}
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="text-4xl font-light tracking-tight">{value}</p>
    </Card>
  );
}

export default function ProfilePage() {
  const clerk = useClerk();
  const data = useData();
  const { startTour } = useOnboarding();
  const { user, identity } = useCurrentUser();
  const { data: profile, loading, error } = useResource("profile", () => data.profile.sync(identity).then(() => data.profile.get()));
  const name = user?.fullName || identity?.email || "You";
  const since = profile && new Date(profile.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div data-testid="profile-page">
      <PageHeader eyebrow="Your account" title="Profile" />
      <div className="mb-8 h-px bg-border" />
      <div className="max-w-4xl space-y-5">
        <Card glow className="animate-fade-up flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-5">
            <Avatar src={user?.imageUrl} name={name} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-2xl font-light" data-testid="profile-name">{name}</p>
              <p className="truncate text-sm text-text-secondary" data-testid="profile-email">{identity?.email || identity?.phone}</p>
              {since && <p className="mt-1 text-xs text-text-secondary" data-testid="profile-member-since">Member since {since}</p>}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button variant="ghost" icon={Compass} onClick={startTour} data-testid="profile-replay-tour-btn">
              Replay tour
            </Button>
            <Button variant="ghost" icon={Settings} onClick={() => clerk.openUserProfile()} data-testid="profile-manage-account-btn">
              Manage account
            </Button>
            <Button variant="danger" icon={LogOut} onClick={() => { try { sessionStorage.clear(); } catch {} clerk.signOut({ redirectUrl: "/sign-in" }); }} data-testid="profile-sign-out-btn">
              Sign out
            </Button>
          </div>
        </Card>

        {error && <Notice tone="error" testId="profile-error">{error}</Notice>}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}</div>
        ) : (
          profile && (
            <div className="stagger grid gap-4 sm:grid-cols-3">
              <Stat icon={BookOpen} label="Diary entries" value={profile.stats.diaryEntries} testId="profile-stat-diary" />
              <Stat icon={Target} label="SNR days" value={profile.stats.snrDays} testId="profile-stat-snr" />
              <Stat icon={Trophy} label="Habits completed" value={profile.stats.habitsCompleted} testId="profile-stat-habits" />
            </div>
          )
        )}
      </div>
    </div>
  );
}
