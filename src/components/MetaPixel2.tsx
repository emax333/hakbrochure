import { useEffect } from 'react';

const PIXEL_ID = '726108517222839';

declare global {
  interface Window {
    fbq: any;
    _fbq: any;
  }
}

export function trackFBEvent2(eventName: string, params?: Record<string, any>, eventId?: string) {
  if (typeof window !== 'undefined' && window.fbq) {
    if (eventId) {
      window.fbq('trackSingle', PIXEL_ID, eventName, params || {}, { eventID: eventId });
    } else {
      window.fbq('trackSingle', PIXEL_ID, eventName, params || {});
    }
  }
}

const MetaPixel2 = () => {
  useEffect(() => {
    const f: any = window;
    const ensureFbq = () => {
      if (f.fbq) return;
      const n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    };

    ensureFbq();
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('trackSingle', PIXEL_ID, 'PageView');
  }, []);

  return null;
};

export default MetaPixel2;
