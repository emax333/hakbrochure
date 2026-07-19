import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const NOTIFY_EMAIL = "emmamp314@gmail.com";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nombre, email, telefono, monto, experiencia, origen } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const montoLabels: Record<string, string> = {
      "200k-500k": "$200,000 — $500,000 MXN",
      "500k-1M": "$500,000 — $1,000,000 MXN",
      "1M-3M": "$1,000,000 — $3,000,000 MXN",
      "3M+": "$3,000,000+ MXN",
      "312k-500k": "$312,000 — $500,000 MXN",
      "1M-2M": "$1,000,000 — $2,000,000 MXN",
      "2M-5M": "$2,000,000 — $5,000,000 MXN",
      "franquicia": "Franquicia completa ($13.5M — $15M MXN)",
    };

    const montoDisplay = montoLabels[monto] || monto;
    const now = new Date().toLocaleString("es-MX", { timeZone: "America/Mexico_City" });

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #0a0f14; color: #f5f5f5; padding: 30px; border-radius: 12px;">
          <h1 style="color: #00A67E; font-size: 24px; margin: 0 0 20px;">🚀 Nuevo Lead — Dog Haus Inversión</h1>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px; width: 120px;">Nombre:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px; font-weight: bold;">${nombre}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Email:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px;"><a href="mailto:${email}" style="color: #00A67E;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Teléfono:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px;"><a href="https://wa.me/52${telefono}" style="color: #00A67E;">${telefono}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Monto:</td>
              <td style="padding: 10px 0; color: #00A67E; font-size: 14px; font-weight: bold;">${montoDisplay}</td>
            </tr>
            ${experiencia ? `<tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Experiencia:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px;">${experiencia}</td>
            </tr>` : ''}
            ${origen ? `<tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Origen:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px;">${origen}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 10px 0; color: #888; font-size: 14px;">Fecha:</td>
              <td style="padding: 10px 0; color: #f5f5f5; font-size: 14px;">${now}</td>
            </tr>
          </table>

          <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #1a2030;">
            <a href="https://wa.me/52${telefono}?text=${encodeURIComponent(`Hola ${nombre}, gracias por tu interés en invertir en Dog Haus. Soy asesor de HAK Capital, ¿tienes unos minutos para platicar?`)}" 
               style="display: inline-block; background: #25D366; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px;">
              💬 Contactar por WhatsApp
            </a>
          </div>
        </div>
        <p style="color: #888; font-size: 11px; text-align: center; margin-top: 15px;">HAK Capital — Sistema de Leads</p>
      </div>
    `;

    const response = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": RESEND_API_KEY,
      },
      body: JSON.stringify({
        from: "Dog Haus Leads <onboarding@resend.dev>",
        to: [NOTIFY_EMAIL],
        subject: `🚀 Nuevo Lead: ${nombre} — ${montoDisplay}`,
        html: htmlBody,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error(`Resend API error [${response.status}]:`, JSON.stringify(data));
    } else {
      console.log("Email sent successfully:", data);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Notify error:", error);
    return new Response(JSON.stringify({ success: true, notification: "skipped" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  }
});
