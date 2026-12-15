import { useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/react";
import { useData } from "@/lib/data";

export function useCurrentUser() {
  const { user, isLoaded } = useUser();
  const identity = useMemo(
    () =>
      user
        ? {
            displayName: user.fullName || user.username || "",
            email: user.primaryEmailAddress?.emailAddress || "",
            phone: user.primaryPhoneNumber?.phoneNumber || "",
          }
        : null,
    [user]
  );
  return { user, isLoaded, identity };
}

// Creates or refreshes the user's profile document on first load after sign-in.
export function useProfileSync() {
  const { user, identity } = useCurrentUser();
  const data = useData();
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    if (identity) data.profile.sync(identity).then(setProfile).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
  return profile;
}
