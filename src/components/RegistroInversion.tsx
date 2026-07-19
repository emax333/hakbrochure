import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { trackFBEvent } from '@/components/MetaPixel';
import { trackFBEvent2 } from '@/components/MetaPixel2';

const MONTOS = [
  { id: '312k-500k', label: '$312,500 – $500,000 MXN', hint: 'Entrada · Serie B' },
  { id: '500k-1M', label: '$500,000 – $1,000,000 MXN', hint: 'Growth · mayor participación' },
  { id: '1M-2M', label: '$1,000,000 – $2,000,000 MXN', hint: 'Premium · atención personalizada' },
  { id: '2M+', label: '$2,000,000+ MXN', hint: 'VIP · acceso anticipado' },
  { id: 'franquicia', label: 'Franquicia completa', hint: '$13.5M – $15M MXN' },
];

const PERFILES = [
  'Ya invierto en bienes raíces o negocios',
  'Busco diversificar mi capital',
  'Quiero ingresos pasivos sin operar',
  'Me interesa participar en franquicias',
  'Estoy evaluando opciones privadas de inversión',
];

const HORARIOS = ['Mañana (9-12h)', 'Mediodía (12-15h)', 'Tarde (15-19h)', 'Noche (19-21h)'];

interface Props {
  variant?: 'hero' | 'section';
}

const RegistroInversion = ({ variant = 'section' }: Props) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [monto, setMonto] = useState('');
  const [perfil, setPerfil] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [horario, setHorario] = useState('');

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100;

  const next = () => {
    if (step === 1 && !monto) {
      toast({ title: 'Selecciona un rango de inversión', variant: 'destructive' });
      return;
    }
    if (step === 2 && !perfil) {
      toast({ title: 'Selecciona tu perfil', variant: 'destructive' });
      return;
    }
    if (step === 1) {
      trackFBEvent('InitiateCheckout', { content_name: 'Fondo HAK 1', currency: 'MXN' });
      trackFBEvent2('InitiateCheckout', { content_name: 'Fondo HAK 1', currency: 'MXN' });
    }
    setStep(step + 1);
  };

  const back = () => setStep(Math.max(1, step - 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = nombre.trim();
    const em = email.trim();
    const tel = telefono.replace(/\D/g, '');
    const ci = ciudad.trim();

    if (n.length < 2) return toast({ title: 'Ingresa tu nombre completo', variant: 'destructive' });
    if (tel.length !== 10) return toast({ title: 'WhatsApp debe tener 10 dígitos', variant: 'destructive' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return toast({ title: 'Correo inválido', variant: 'destructive' });
    if (ci.length < 2) return toast({ title: 'Ingresa tu ciudad', variant: 'destructive' });
    if (!horario) return toast({ title: 'Selecciona un horario', variant: 'destructive' });

    setLoading(true);
    const eventId = crypto.randomUUID();
    sessionStorage.setItem('lead_event_id', eventId);
    sessionStorage.setItem('lead_nombre', n);

    try {
      await supabase.functions.invoke('notify-lead', {
        body: {
          nombre: n,
          email: em,
          telefono: tel,
          monto,
          experiencia: `${perfil} · ${ci} · ${horario}`,
          origen: 'brochureinteractivo1',
        },
      });
    } catch (err) {
      console.error('notify-lead error', err);
    }
    navigate('/gracias');
  };

  const wrapper =
    variant === 'hero'
      ? 'bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#c9a961]/30 rounded-2xl p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(201,169,97,0.35)]'
      : 'bg-[#0a0a0a] border border-[#c9a961]/20 rounded-2xl p-6 md:p-10';

  return (
    <div className={wrapper}>
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#c9a961] font-bold flex items-center gap-1.5">
            <Lock className="h-3 w-3" /> Información privada
          </span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            Paso {step}/3
          </span>
        </div>
        <Progress value={progress} className="h-1.5 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-[#c9a961] [&>div]:to-[#e8c87a]" />
      </div>

      {step === 1 && (
        <div className="mb-4">
          <h3 className="text-xl md:text-2xl font-black text-white leading-tight">
            Solicita información privada
          </h3>
          <p className="text-xs text-white/60 mt-1">
            Un asesor de HAK Capital te contactará en menos de 24 h.
          </p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }}>
            <p className="text-sm font-bold text-white mb-3">¿Cuánto te interesa invertir?</p>
            <div className="space-y-2">
              {MONTOS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMonto(m.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    monto === m.id
                      ? 'border-[#c9a961] bg-[#c9a961]/10'
                      : 'border-white/10 hover:border-[#c9a961]/40 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-white text-sm">{m.label}</p>
                      <p className="text-[11px] text-white/50 mt-0.5">{m.hint}</p>
                    </div>
                    {monto === m.id && <CheckCircle2 className="h-5 w-5 text-[#c9a961] flex-shrink-0" />}
                  </div>
                </button>
              ))}
            </div>
            <Button
              onClick={next}
              className="w-full mt-5 rounded-full py-6 text-sm font-bold bg-gradient-to-r from-[#c9a961] to-[#e8c87a] text-black hover:opacity-95"
            >
              Continuar <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }}>
            <p className="text-sm font-bold text-white mb-3">¿Cuál es tu perfil?</p>
            <div className="space-y-2">
              {PERFILES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPerfil(p)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    perfil === p
                      ? 'border-[#c9a961] bg-[#c9a961]/10'
                      : 'border-white/10 hover:border-[#c9a961]/40 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-white">{p}</p>
                    {perfil === p && <CheckCircle2 className="h-5 w-5 text-[#c9a961] flex-shrink-0" />}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-5">
              <Button type="button" onClick={back} variant="outline" className="rounded-full py-6 px-5 border-white/20 text-white hover:bg-white/5">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Button onClick={next} className="flex-1 rounded-full py-6 text-sm font-bold bg-gradient-to-r from-[#c9a961] to-[#e8c87a] text-black hover:opacity-95">
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.form key="s3" onSubmit={handleSubmit} initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }}>
            <p className="text-sm font-bold text-white mb-3">Datos de contacto</p>
            <div className="space-y-3">
              <div>
                <Label className="text-[10px] uppercase tracking-wider text-white/50">Nombre completo</Label>
                <Input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" maxLength={100} required
                  className="mt-1 rounded-lg bg-white/[0.03] border-white/10 text-white" />
              </div>
              <div>
                <Label className="text-[10px] uppercase tracking-wider text-white/50">WhatsApp (10 dígitos)</Label>
                <Input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="55 1234 5678" maxLength={15} required
                  className="mt-1 rounded-lg bg-white/[0.03] border-white/10 text-white" />
              </div>
              <div>
                <Label className="text-[10px] uppercase tracking-wider text-white/50">Correo electrónico</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" maxLength={255} required
                  className="mt-1 rounded-lg bg-white/[0.03] border-white/10 text-white" />
              </div>
              <div>
                <Label className="text-[10px] uppercase tracking-wider text-white/50">Ciudad</Label>
                <Input value={ciudad} onChange={(e) => setCiudad(e.target.value)} placeholder="CDMX, Monterrey…" maxLength={80} required
                  className="mt-1 rounded-lg bg-white/[0.03] border-white/10 text-white" />
              </div>
              <div>
                <Label className="text-[10px] uppercase tracking-wider text-white/50">Mejor horario para contactarte</Label>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  {HORARIOS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHorario(h)}
                      className={`text-xs rounded-lg border p-2.5 transition-all ${
                        horario === h ? 'border-[#c9a961] bg-[#c9a961]/10 text-white' : 'border-white/10 text-white/70 hover:border-[#c9a961]/40'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <Button type="button" onClick={back} variant="outline" className="rounded-full py-6 px-5 border-white/20 text-white hover:bg-white/5" disabled={loading}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 rounded-full py-6 text-sm font-bold bg-gradient-to-r from-[#c9a961] to-[#e8c87a] text-black hover:opacity-95">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Enviando…</> : <>Quiero información de la ronda <ArrowRight className="ml-2 h-4 w-4" /></>}
              </Button>
            </div>
            <p className="text-[10px] text-white/40 text-center mt-3">
              Tus datos serán utilizados únicamente para brindarte información sobre Fondo HAK 1.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RegistroInversion;
