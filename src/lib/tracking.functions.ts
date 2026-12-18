import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { trackingNumberSchema } from "./tracking";

export const trackShipment = createServerFn({ method: "GET" })
  .inputValidator((data: { trackingNumber: string }) => ({
    trackingNumber: trackingNumberSchema.parse(data.trackingNumber),
  }))
  .handler(async ({ data }) => {
    // Both values are public; the build-time copies keep tracking working on hosts
    // that do not set the server-side variables.
    const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

    if (!url || !key) {
      return { shipment: null, error: "Tracking is temporarily unavailable. Please try again shortly." };
    }

    const supabasePublic = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { data: rows, error } = await supabasePublic.rpc("get_shipment_tracking", {
      _tracking_number: data.trackingNumber,
    });

    if (error) {
      return { shipment: null, error: "We couldn’t reach tracking right now. Please try again." };
    }

    return { shipment: rows[0] ?? null, error: null };
  });
