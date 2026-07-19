import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PIXEL_ID = "1385341130061642";

async function sha256(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value.trim().toLowerCase());
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const META_CAPI_TOKEN = Deno.env.get("META_CAPI_TOKEN");
    if (!META_CAPI_TOKEN) {
      throw new Error("META_CAPI_TOKEN not configured");
    }

    const body = await req.json();
    const {
      event_name,
      event_id,
      email,
      phone,
      first_name,
      last_name,
      fbc,
      fbp,
      external_id,
      custom_data,
    } = body;

    // Build user_data with hashed PII
    const user_data: Record<string, any> = {};
    if (email) user_data.em = [await sha256(email)];
    if (phone) user_data.ph = [await sha256(phone)];
    if (first_name) user_data.fn = [await sha256(first_name)];
    if (last_name) user_data.ln = [await sha256(last_name)];
    if (external_id) user_data.external_id = [await sha256(external_id)];
    if (fbc) user_data.fbc = fbc;
    if (fbp) user_data.fbp = fbp;

    // Client IP and User Agent from request
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const userAgent = req.headers.get("user-agent");
    if (clientIp) user_data.client_ip_address = clientIp;
    if (userAgent) user_data.client_user_agent = userAgent;

    const eventPayload = {
      data: [
        {
          event_name,
          event_time: Math.floor(Date.now() / 1000),
          event_id,
          action_source: "website",
          user_data,
          custom_data: custom_data || {},
        },
      ],
    };

    const response = await fetch(
      `https://graph.facebook.com/v19.0/${PIXEL_ID}/events?access_token=${META_CAPI_TOKEN}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventPayload),
      }
    );

    const result = await response.json();

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: response.ok ? 200 : 400,
    });
  } catch (error) {
    console.error("CAPI Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
