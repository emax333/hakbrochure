import { useEffect, useState } from 'react';

export interface LeadContext {
  nombre?: string;
  asesor?: string;
  telefonoAsesor?: string;
  capital?: string;
  origen?: string;
  perfil?: string;
  utmSource?: string;
  utmCampaign?: string;
  visitorId: string;
}

const STORAGE_KEY = 'hak_brochure_lead_context';
const VISITOR_KEY = 'hak_brochure_visitor_id';

function readParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key);
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null') return undefined;
  return trimmed;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return 'v_temp';
  }
}

/**
 * Lee parámetros de URL (?nombre=&asesor=&telefono_asesor=&capital=&origen=&perfil=&utm_source=&utm_campaign=),
 * los combina con lo guardado previamente en localStorage (para no perder el
 * contexto si el usuario navega dentro de la página) y nunca expone
 * "undefined"/"null" a la UI.
 */
export function useLeadContext(): LeadContext {
  const [context, setContext] = useState<LeadContext>(() => ({ visitorId: 'v_temp' }));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl: Partial<LeadContext> = {
      nombre: readParam(params, 'nombre'),
      asesor: readParam(params, 'asesor'),
      telefonoAsesor: readParam(params, 'telefono_asesor'),
      capital: readParam(params, 'capital'),
      origen: readParam(params, 'origen'),
      perfil: readParam(params, 'perfil'),
      utmSource: readParam(params, 'utm_source'),
      utmCampaign: readParam(params, 'utm_campaign'),
    };

    let stored: Partial<LeadContext> = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = {};
    }

    const merged: LeadContext = {
      visitorId: getOrCreateVisitorId(),
      nombre: fromUrl.nombre ?? stored.nombre,
      asesor: fromUrl.asesor ?? stored.asesor,
      telefonoAsesor: fromUrl.telefonoAsesor ?? stored.telefonoAsesor,
      capital: fromUrl.capital ?? stored.capital,
      origen: fromUrl.origen ?? stored.origen,
      perfil: fromUrl.perfil ?? stored.perfil,
      utmSource: fromUrl.utmSource ?? stored.utmSource,
      utmCampaign: fromUrl.utmCampaign ?? stored.utmCampaign,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      /* localStorage no disponible — continuar sin persistencia */
    }

    setContext(merged);
  }, []);

  return context;
}
