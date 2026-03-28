"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./useAuth";
import type { SubscriptionStatus } from "@/types/database";

export function useSubscription() {
  const { user } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus>("free");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setStatus("free");
      setIsLoading(false);
      return;
    }

    async function fetchStatus() {
      const { data, error } = await supabase
        .from("profiles")
        .select("subscription_status")
        .eq("id", user!.id)
        .single();

      if (error || !data) {
        // No profile row yet — treat as free
        setStatus("free");
      } else {
        setStatus(data.subscription_status ?? "free");
      }
      setIsLoading(false);
    }

    fetchStatus();
  }, [user]);

  const isPremium = status === "active";

  return { status, isPremium, isLoading };
}
