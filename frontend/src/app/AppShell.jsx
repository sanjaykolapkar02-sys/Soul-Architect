import { Outlet } from "react-router-dom";
import TopNav from "@/app/TopNav";
import { useProfileSync } from "@/contexts/AuthContext";

export default function AppShell() {
  useProfileSync();
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-8 lg:px-12 xl:px-14">
        <TopNav />
        <main data-testid="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
