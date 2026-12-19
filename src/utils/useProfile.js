import { useEffect, useState } from "react";
import { getProgress } from "../utils/progressSystem";

export const useProfile = () => {
  const [profile, setProfile] = useState(getProgress());

  useEffect(() => {
    const interval = setInterval(() => {
      setProfile(getProgress());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return profile;
};