import { useEffect } from 'react';
import { captureFbclid } from '@/utils/cookies';

const PIXEL_ID = '1385341130061642';

declare global {
  interface Window {
    fbq: any;
    _fbq: any;
  }
}

export function trackFBEvent(eventName: string, params?: Record<string, any>, eventId?: string) {
  if (typeof window !== 'undefined' && window.fbq) {
    if (eventId) {
      window.fbq('track', eventName, params || {}, { eventID: eventId });
    } else {
      window.fbq('track', eventName, params || {});
    }
  }
}

const MetaPixel = () => {
  useEffect(() => {
    // Capturar fbclid antes de inicializar
    captureFbclid();

    // Queue
    const f: any = window;
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];

    // autoConfig false ANTES de init
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');

    // Script append
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);

    return () => {
      // Cleanup
      const existing = document.querySelector('script[src="https://connect.facebook.net/en_US/fbevents.js"]');
      if (existing) existing.remove();
    };
  }, []);

  return null;
};

export default MetaPixel;
