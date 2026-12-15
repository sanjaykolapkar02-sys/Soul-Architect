import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Show } from "@clerk/react";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import AppShell from "@/app/AppShell";
import LoginPage from "@/features/auth/pages/LoginPage";
import DiaryPage from "@/features/diary/pages/DiaryPage";
import DiaryEditPage from "@/features/diary/pages/DiaryEditPage";
import DiaryArchivePage from "@/features/diary/pages/DiaryArchivePage";
import SNRPage from "@/features/snr/pages/SNRPage";
import SNRArchivePage from "@/features/snr/pages/SNRArchivePage";
import HabitPage from "@/features/habit/pages/HabitPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";

function Protected({ children }) {
  return (
    <>
      <Show when="signed-in">{children}</Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ClerkAuthProvider>
        <Routes>
          <Route path="/sign-in/*" element={<LoginPage mode="sign-in" />} />
          <Route path="/sign-up/*" element={<LoginPage mode="sign-up" />} />
          <Route path="/login" element={<Navigate to="/sign-in" replace />} />
          <Route element={<Protected><AppShell /></Protected>}>
            <Route index element={<Navigate to="/diary" replace />} />
            <Route path="diary" element={<DiaryPage />} />
            <Route path="diary/entry/:entryId" element={<DiaryEditPage />} />
            <Route path="snr" element={<SNRPage />} />
            <Route path="habit" element={<HabitPage />} />
            <Route path="archive/diary" element={<DiaryArchivePage />} />
            <Route path="archive/snr" element={<SNRArchivePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ClerkAuthProvider>
    </BrowserRouter>
  );
}
