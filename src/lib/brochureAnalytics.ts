import { supabase } from '@/integrations/supabase/client';
import type { LeadContext } from '@/hooks/useLeadContext';

export type BrochureEvent =
  | 'brochure_viewed'
  | 'personalized_brochure_viewed'
  | 'hero_calculator_clicked'
  | 'hero_calendar_clicked'
  | 'hero_whatsapp_clicked'
  | 'interest_selected'
  | 'comparison_viewed'
  | 'mechanism_viewed'
  | 'distribution_viewed'
  | 'timeline_city_opened'
  | 'calculator_started'
  | 'shares_changed'
  | 'scenario_selected'
  | 'payment_mode_selected'
  | 'calculator_completed'
  | 'calculator_whatsapp_clicked'
  | 'calculator_calendar_clicked'
  | 'investment_level_selected'
  | 'evidence_tab_opened'
  | 'document_requested'
  | 'faq_opened'
  | 'precall_capital_selected'
  | 'precall_goal_selected'
  | 'precall_horizon_selected'
  | 'calendar_clicked'
  | 'whatsapp_clicked'
  | 'brochure_completed';

const SESSION_KEY = 'hak_brochure_session';

interface SessionState {
  interest?: string;
  shares?: number;
  investmentAmount?: number;
  scenario?: string;
  paymentMode?: string;
  investmentGoal?: string;
  horizon?: string;
  scrollPercentage?: number;
  calculatorCompleted?: boolean;
  calendarClicked?: boolean;
  whatsappClicked?: boolean;
  documentRequested?: boolean;
}

function readSession(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSession(state: SessionState) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    /* noop */
  }
}

/**
 * Registra un evento del brochure. Guarda el estado acumulado de la sesión
 * en localStorage y, si existe la tabla brochure_sessions en Supabase,
 * intenta persistirlo (falla en silencio si la tabla aún no existe —
 * ver nota de auditoría en el resumen de entrega).
 */
export function trackBrochureEvent(
  event: BrochureEvent,
  payload: Record<string, unknown>,
  lead?: LeadContext,
) {
  const session = readSession();
  const updated: SessionState = { ...session, ...payload };
  writeSession(updated);

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log('[brochure_event]', event, payload);
  }

  // Intento best-effort de persistencia. La tabla brochure_sessions no
  // existe aún en el esquema tipado de Supabase (ver types.ts); este
  // insert se ignora en silencio hasta que se cree la tabla y se
  // regeneren los tipos.
  try {
    const client = supabase as unknown as {
      from: (table: string) => { insert: (rows: Record<string, unknown>[]) => Promise<unknown> };
    };
    void client
      .from('brochure_sessions')
      .insert([
        {
          visitor_id: lead?.visitorId,
          nombre: lead?.nombre ?? null,
          asesor: lead?.asesor ?? null,
          utm_source: lead?.utmSource ?? null,
          utm_campaign: lead?.utmCampaign ?? null,
          event,
          ...updated,
          updated_at: new Date().toISOString(),
        },
      ])
      .catch(() => {
        /* tabla aún no existe — no interrumpir la experiencia del usuario */
      });
  } catch {
    /* Supabase no disponible — continuar sin persistencia remota */
  }
}
