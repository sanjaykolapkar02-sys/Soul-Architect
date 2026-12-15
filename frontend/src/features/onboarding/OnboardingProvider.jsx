import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import FirstTimePrompt from "@/features/onboarding/FirstTimePrompt";
import Tour from "@/features/onboarding/Tour";
import { TOUR_STEPS } from "@/features/onboarding/steps";
import { useData } from "@/lib/data";

const OnboardingContext = createContext({ startTour: () => {} });

export const useOnboarding = () => useContext(OnboardingContext);

export default function OnboardingProvider({ profile, children }) {
  const data = useData();
  const [phase, setPhase] = useState("idle");

  useEffect(() => {
    if (profile && !profile.onboardingStatus) setPhase("ask");
  }, [profile]);

  const record = useCallback((status) => data.profile.setOnboarding(status).catch(() => {}), [data]);
  const startTour = useCallback(() => setPhase("tour"), []);
  const value = useMemo(() => ({ startTour }), [startTour]);

  const decline = () => {
    record("declined");
    setPhase("idle");
  };
  const closeTour = (status) => {
    record(status);
    setPhase("idle");
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      {phase === "ask" && <FirstTimePrompt onYes={startTour} onNo={decline} />}
      {phase === "tour" && <Tour steps={TOUR_STEPS} onClose={closeTour} />}
    </OnboardingContext.Provider>
  );
}
