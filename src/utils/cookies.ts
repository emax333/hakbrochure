// Cookie utilities for Meta Pixel matching — agnóstico al proyecto

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

/** Captura fbclid de la URL y la persiste como _fbc (90 días) */
export function captureFbclid() {
  const params = new URLSearchParams(window.location.search);
  const fbclid = params.get('fbclid');
  if (fbclid) {
    const fbc = `fb.1.${Date.now()}.${fbclid}`;
    setCookie('_fbc', fbc, 90);
  }
}

/** Lee _fbp puesta automáticamente por el Pixel */
export function getFbp(): string | null {
  return getCookie('_fbp');
}

/** Lee _fbc */
export function getFbc(): string | null {
  return getCookie('_fbc');
}

/** Genera y persiste un external_id (UUID) por 180 días */
export function getExternalId(): string {
  let eid = getCookie('_eid');
  if (!eid) {
    eid = crypto.randomUUID();
    setCookie('_eid', eid, 180);
  }
  return eid;
}
