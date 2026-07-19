import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, MessageCircle, Mail, ArrowLeft, Phone, Calendar, FileText, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackFBEvent } from '@/components/MetaPixel';
import MetaPixel from '@/components/MetaPixel';

const WHATSAPP = '5539989043';
const EMAIL = 'info@hakcapital.com.mx';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const Gracias = () => {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    const eventId = sessionStorage.getItem('lead_event_id');
    if (!eventId) return;

    trackFBEvent('Lead', {
      content_name: 'Dog Haus Inversión',
      currency: 'MXN',
    }, eventId);

    sessionStorage.removeItem('lead_event_id');
    sessionStorage.removeItem('lead_nombre');
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
      <MetaPixel />

      <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-lg w-full">
        <motion.div variants={fadeUp} className="text-center mb-8">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 glow-primary">
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-3">¡GRACIAS!</h1>
          <p className="text-muted-foreground text-lg">
            Tu solicitud ha sido recibida. Un asesor de HAK Capital te contactará en las próximas <strong className="text-foreground">24 horas</strong>.
          </p>
        </motion.div>

        <motion.div variants={fadeUp} className="bg-card border border-border rounded-2xl p-8 mb-6">
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-4 text-center">Contacto Inmediato</p>

          <div className="space-y-3">
            <a
              href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, acabo de registrarme para invertir en Dog Haus. Quisiera más información.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button className="w-full bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-full py-5 text-base font-bold">
                <MessageCircle className="mr-2 h-5 w-5" /> WhatsApp — Hablar Ahora
              </Button>
            </a>

            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Interés en inversión Dog Haus')}`} className="block">
              <Button variant="outline" className="w-full rounded-full py-5 border-border hover:border-primary/40 text-base">
                <Mail className="mr-2 h-5 w-5" /> Enviar Email
              </Button>
            </a>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="bg-card border border-border rounded-2xl p-8 mb-6">
          <h3 className="font-bold text-xl mb-4 text-center" style={{ fontFamily: 'Bebas Neue' }}>¿QUÉ SIGUE?</h3>
          <div className="space-y-4">
            {[
              { icon: Phone, step: '1', text: 'Recibirás una llamada o mensaje de un asesor de HAK Capital.' },
              { icon: FileText, step: '2', text: 'Te enviaremos el brochure completo con el plan de inversión.' },
              { icon: Calendar, step: '3', text: 'Agenda una reunión para resolver todas tus dudas.' },
              { icon: Shield, step: '4', text: 'Define tu monto y comienza como socio accionista.' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary text-sm font-bold">{item.step}</span>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed pt-1">{item.text}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="text-center">
          <Link to="/landing">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver a la landing
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Gracias;
