import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform, useInView } from 'framer-motion';
import { ArrowRight, CheckCircle2, MapPin, TrendingUp, Users, Building2, Star, Award, Shield, Clock, Phone, Zap, DollarSign, Briefcase, Eye, AlertTriangle, BarChart3, Lock, MessageCircle, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import MetaPixel from '@/components/MetaPixel';
import { supabase } from '@/integrations/supabase/client';
import { getFbc, getFbp, getExternalId } from '@/utils/cookies';
import dogHausInterior from '@/assets/doghaus-interior.jpg';
import jakePaulChef from '@/assets/jake-paul-chef.png';

const WHATSAPP = '5539989043';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

/* ─── Animated counter ─── */
const CountUp = ({ end, suffix = '', prefix = '' }: { end: number; suffix?: string; prefix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1600;
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            setValue(Math.round(eased * end));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [end]);

  return <span ref={ref} className="font-mono-nums">{prefix}{value.toLocaleString()}{suffix}</span>;
};

/* ─── Animated bar that grows on scroll ─── */
const AnimatedBar = ({ height, color, delay = 0 }: { height: string; color: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  return (
    <div ref={ref} className={`w-10 rounded-t-md transition-all duration-1000 ease-out ${color}`}
      style={{ height: inView ? height : '0%', transitionDelay: `${delay}ms` }} />
  );
};

const Landing2 = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', monto: '', fuente: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* Investment calculator */
  const [calcAmount, setCalcAmount] = useState(1000000);

  /* Scroll progress */
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 80, damping: 30 });

  /* Navbar blur on scroll */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Hero parallax */
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(heroProgress, [0, 0.8], [1, 0.3]);
  const validate = useCallback(() => {
    const e: Record<string, string> = {};
    if (!form.nombre || form.nombre.trim().length < 2) e.nombre = 'Nombre requerido';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email inválido';
    if (!form.telefono || !/^\d{10}$/.test(form.telefono)) e.telefono = 'Teléfono a 10 dígitos';
    if (!form.monto) e.monto = 'Selecciona un monto';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const eventId = crypto.randomUUID();
    const fbc = getFbc();
    const fbp = getFbp();
    const externalId = getExternalId();

    try {
      await supabase.functions.invoke('meta-capi', {
        body: {
          event_name: 'Lead',
          event_id: eventId,
          email: form.email,
          phone: form.telefono,
          first_name: form.nombre.split(' ')[0],
          last_name: form.nombre.split(' ').slice(1).join(' ') || '',
          fbc, fbp, external_id: externalId,
          custom_data: { currency: 'MXN', content_name: 'Dog Haus Inversión', value: form.monto },
        },
      });

      await supabase.from('leads').insert({
        nombre: form.nombre, email: form.email, telefono: form.telefono,
        monto_inversion: form.monto, source: form.fuente || 'landing2_doghaus', event_id: eventId,
      });

      await supabase.functions.invoke('notify-lead', {
        body: { nombre: form.nombre, email: form.email, telefono: form.telefono, monto: form.monto },
      });

      sessionStorage.setItem('lead_event_id', eventId);
      sessionStorage.setItem('lead_nombre', form.nombre);
      navigate('/landing/gracias');
    } catch (err) {
      console.error('Error submitting lead:', err);
    } finally {
      setLoading(false);
    }
  };

  const scrollToForm = () => {
    document.getElementById('formulario')?.scrollIntoView({ behavior: 'smooth' });
  };

  /* Calculator helpers — annual */
  const hakAnnual = calcAmount * 0.22;
  const cetesAnnual = calcAmount * 0.075;
  const pagareAnnual = calcAmount * 0.034;
  const fondosDeudaAnnual = calcAmount * 0.06;
  const hakYear5 = calcAmount * Math.pow(1.22, 5);
  const cetesYear5 = calcAmount * Math.pow(1.075, 5);
  const diffYear5 = hakYear5 - cetesYear5;

  const formatMXN = (n: number) => '$' + Math.round(n).toLocaleString('es-MX');

  /* FAQ data */
  const faqItems = [
    { q: '¿Cuándo recibo mi primer pago?', a: 'Desde el primer mes de operación de la primera unidad. El 12% preferente se paga mensualmente (1% mensual). Las utilidades variables (10%) se distribuyen anualmente al cierre fiscal. Todo en pesos mexicanos.', defaultOpen: true },
    { q: '¿Es legal? ¿Qué respaldo jurídico tengo?', a: 'Adquieres acciones Serie B de HAK Capital, S.A.P.I. de C.V. Tu aportación se formaliza mediante asamblea de accionistas con acta que acredita tu calidad como socio accionista del portafolio Dog Haus México. Todo bajo la Ley General de Sociedades Mercantiles. Estructura SAPI de CV con libros corporativos y actas de asamblea — tu participación está legalmente blindada.', defaultOpen: true },
    { q: '¿Qué son las acciones Serie B?', a: 'Acciones con derechos económicos (participación en utilidades) pero sin voto ni intervención operativa. Tú cobras. HAK Capital opera.' },
    { q: '¿Qué rendimientos puedo esperar?', a: 'Hasta 22% anual estimado: 12% preferente + 10% variable. Los CETES pagan 7.5%. La diferencia sobre $1,000,000 MXN es más de $145,000 adicionales al año.', defaultOpen: true },
    { q: '¿Cuáles son los riesgos reales?', a: 'Toda inversión conlleva riesgos. Los principales en este caso son:\n\n— Riesgo operativo: el desempeño de las unidades puede variar respecto a las proyecciones. El rendimiento variable (10%) depende de las ventas reales de cada sucursal.\n\n¿Cómo se mitigan?\n\n✓ HAK Capital aporta 35+ años de experiencia operativa en A&B para minimizar el riesgo de ejecución.\n✓ El modelo está probado: Dog Haus opera 50+ sucursales en EE.UU. con resultados documentados.\n✓ Estructura SAPI de CV con libros corporativos y actas de asamblea — tu participación está legalmente blindada.\n\nEste es un instrumento de capital privado. No es un depósito bancario ni un instrumento garantizado por el gobierno. Invierten personas con horizonte de al menos 2 años.', defaultOpen: true },
    { q: '¿Qué pasa si las ventas son menores?', a: 'El 12% preferente es el piso — se paga antes que cualquier otra distribución. Si las utilidades variables son menores, el diferencial se ajusta en el siguiente corte fiscal.' },
    { q: '¿Puedo vender o heredar mis acciones?', a: 'El plazo mínimo de permanencia es de 24 meses, necesario para la salud del modelo financiero. Después de ese periodo, puedes vender el 100% de tus acciones mediante recompra por HAK Capital o transferencia a un tercero. También puedes heredarlas a tus beneficiarios.' },
    { q: '¿Cuántas acciones puedo comprar?', a: 'Desde 20 acciones ($200,000 MXN). Incrementos en múltiplos de 5. Puedes invertir desde cualquier país. Proceso 100% remoto.' },
    { q: '¿Qué impuestos aplican?', a: 'Persona física: 10% ISR sobre dividendos, retenido en la fuente. Persona moral: se declara como ingreso ordinario. Extranjeros: 10% ISR salvo tratado fiscal vigente.' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <MetaPixel />

      {/* Scroll Progress Bar — Gold */}
      <motion.div className="scroll-progress" style={{ scaleX }} />

      {/* Sticky Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-background/80 backdrop-blur-xl border-b border-border/40' : ''}`}>
        <div className="container mx-auto px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm md:text-lg font-bold tracking-wider" style={{ fontFamily: 'Bebas Neue' }}>
            HAK CAPITAL <span className="text-muted-foreground">×</span> DOG HAUS
          </span>
          <Button onClick={scrollToForm} size="sm" className="bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full text-xs px-5 hidden md:flex">
            Hablar con un asesor <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Button>
        </div>
      </nav>

      {/* Top Bar — Urgency */}
      <div className="mt-10 md:mt-11 bg-accent text-accent-foreground text-center py-2 px-4 text-xs md:text-sm font-semibold">
        <span className="flex items-center justify-center gap-2">
          <Zap className="h-3.5 w-3.5" /> Capital limitado — Solo 5 unidades en primera ronda <Zap className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/* 1. HERO                                      */}
      {/* ═══════════════════════════════════════════ */}
      <section ref={heroRef} className="relative min-h-[85vh] flex items-center pt-16 overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y: heroY }}>
          <img src={dogHausInterior} alt="Restaurante Dog Haus" className="w-full h-[120%] object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-background/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/50" />
        </motion.div>

        <div className="relative container mx-auto px-4 py-14">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-2xl">
            {/* Pulsing red badge */}
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 mb-5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive"></span>
              </span>
              <span className="text-destructive text-xs font-bold uppercase tracking-wider">⚡ Solo 5 cupos disponibles · Primera ronda · Cierra al completarse</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.95] mb-5">
              TU DINERO EN CETES TE ESTÁ COSTANDO <span className="text-gradient-gold">$145,000</span> AL AÑO.
            </motion.h1>

            <motion.p variants={fadeUp} className="text-muted-foreground text-lg md:text-2xl mb-7 max-w-xl leading-relaxed">
              Inversionistas calificados ya reciben <strong className="text-foreground">hasta 22% anual</strong> participando como socios accionistas en restaurantes <strong className="text-foreground">Dog Haus</strong> — sin operar el negocio, sin complicaciones.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
              <Button onClick={scrollToForm} size="lg" className="shimmer-btn bg-gradient-cta hover:opacity-90 text-primary-foreground text-lg px-10 py-6 rounded-full glow-primary transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_-5px_hsl(158_70%_37%/0.4)]">
                → Hablar con un asesor
              </Button>
              <a href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, me interesa invertir en Dog Haus.')}`} target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-full border-border hover:border-primary/30 w-full sm:w-auto transition-all duration-300 hover:scale-[1.02]">
                  💬 Hablar por WhatsApp ahora
                </Button>
              </a>
            </motion.div>

            <motion.p variants={fadeUp} className="mt-4 text-xs md:text-sm text-muted-foreground">
              73 personas solicitaron información esta semana · Apertura Mérida: Junio 2026
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/* EL PROBLEMA                                   */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14 bg-card">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-destructive tracking-[0.2em] uppercase text-xs mb-3 font-bold text-center">El costo real de no hacer nada</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-4xl md:text-5xl font-bold text-center mb-4">
              Mientras CETES te pagan 7.5%, <span className="text-gradient-gold">la inflación real te roba 4.7%.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg text-center mb-10 max-w-2xl mx-auto">
              Tu rendimiento neto en CETES es de apenas <strong className="text-foreground">2.8% real</strong>. No estás ganando. Estás perdiendo poder adquisitivo.
            </motion.p>

            {/* Comparison table */}
            <motion.div variants={fadeUp} className="overflow-x-auto">
              <table className="w-full max-w-2xl mx-auto text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-muted-foreground font-semibold">Instrumento</th>
                    <th className="text-center py-3 px-4 text-muted-foreground font-semibold">Rendimiento</th>
                    <th className="text-right py-3 px-4 text-muted-foreground font-semibold">Con $1,000,000 MXN</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Pagaré Bancario', rate: '3.4%', result: '$34,000 al año', highlight: false },
                    { name: 'Fondos de Deuda', rate: '6.0%', result: '$60,000 al año', highlight: false },
                    { name: 'CETES', rate: '7.5%', result: '$75,000 al año', highlight: false },
                    { name: 'Fondo HAK 1', rate: 'hasta 22%', result: '$220,000 al año', highlight: true },
                  ].map((row) => (
                    <tr key={row.name} className={`border-b border-border/20 ${row.highlight ? 'bg-accent/10' : ''}`}>
                      <td className={`py-3 px-4 font-semibold ${row.highlight ? 'text-accent' : 'text-foreground'}`}>{row.name}</td>
                      <td className={`py-3 px-4 text-center font-bold font-mono-nums ${row.highlight ? 'text-accent' : 'text-muted-foreground'}`}>{row.rate}</td>
                      <td className={`py-3 px-4 text-right font-mono-nums ${row.highlight ? 'text-accent font-bold' : 'text-muted-foreground'}`}>{row.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>

            <motion.p variants={fadeUp} className="text-center text-foreground font-bold text-lg md:text-xl mt-8 max-w-2xl mx-auto leading-relaxed">
              La diferencia es de <span className="text-accent">$145,000 MXN al año</span>. Ese dinero existe — la pregunta es si lo recibes tú o lo dejas en el banco.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* BRAND / AUTORIDAD — NO ES UNA STARTUP         */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-12 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-10">
              <p className="text-primary tracking-[0.2em] uppercase text-xs font-semibold mb-3">La Marca</p>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold">No inviertes en un restaurante cualquiera. Es una franquicia con <span className="text-gradient-primary">15 años de resultados.</span></h2>
              <p className="text-muted-foreground text-lg md:text-xl mt-4 max-w-3xl mx-auto leading-relaxed">
                Dog Haus inicia su expansión a México. <strong className="text-foreground">Puedes ser socio accionista o franquiciatario directo.</strong>
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="rounded-2xl border border-border/40 overflow-hidden shadow-2xl mb-10">
              <video src="/videos/doghaus-intro.mp4" autoPlay playsInline controls className="w-full h-auto rounded-2xl" />
            </motion.div>

            {/* CIFRAS — debajo del video principal */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center max-w-4xl mx-auto mt-10">
              {[
                { end: 1.8, prefix: '$', suffix: 'M', label: 'Venta Promedio Anual', sub: 'Por unidad (USD)', isDecimal: true },
                { end: 50, prefix: '', suffix: '+', label: 'Sucursales en USA', sub: 'Modelo probado' },
                { end: 35, prefix: '', suffix: '+', label: 'Años de Experiencia', sub: 'Equipo HAK Capital' },
                { end: 250, prefix: '$', suffix: 'M', label: 'Capital Gestionado', sub: 'Historial del equipo' },
              ].map((item) => (
                <motion.div key={item.label} variants={fadeUp}>
                  <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-gradient-primary">
                    {item.isDecimal ? (
                      <span className="font-mono-nums">{item.prefix}1.8{item.suffix}</span>
                    ) : (
                      <CountUp end={item.end} prefix={item.prefix} suffix={item.suffix} />
                    )}
                  </p>
                  <p className="text-foreground text-sm font-semibold mt-2">{item.label}</p>
                  <p className="text-muted-foreground text-xs">{item.sub}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="text-center max-w-3xl mx-auto space-y-5">
              <p className="text-muted-foreground text-lg md:text-xl leading-relaxed">
                Cadena de restaurantes <strong className="text-foreground">fast casual</strong> fundada en 2010 en Pasadena, California, franquiciando desde 2013. Famosa por su concepto <strong className="text-foreground">"Burgers, Brats & Brews"</strong> — hot dogs gourmet, salchichas, hamburguesas y cerveza artesanal.
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                Sports bar galardonado con hot dogs, hamburguesas, pollo frito y opciones plant-based, con un programa de bar creativo que le ha ganado una base de fanáticos leales en todo USA. <strong className="text-foreground">Promedio de ventas: $1.8 millones de dólares por unidad.</strong>
              </p>
              <p className="text-foreground text-lg md:text-xl font-semibold leading-relaxed border-l-2 border-primary pl-4 text-left">
                No estás apostando a que algo funcione. Te estás sumando a algo que ya funciona.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
                {[
                  { icon: Award, text: '"Top Brand to Buy" — Franchise Times' },
                  { icon: Star, text: '#6 Movers & Shakers — Fast Casual' },
                  { icon: TrendingUp, text: '#12 Future 50 — Restaurant Business' },
                  { icon: Shield, text: '100% ingredientes premium sin hormonas' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-2 text-left bg-secondary/30 border border-border/30 rounded-xl p-3">
                    <item.icon className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80 text-xs font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-xs pt-2">Desde 2010 · Pasadena, California · +50 sucursales en USA</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* EXPANSIÓN MÉXICO                              */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-12">
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Expansión México</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-4xl md:text-5xl font-bold">5 UNIDADES · <span className="text-gradient-primary">PRIMERA FASE</span></motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="flex justify-center mb-10">
            <img src="/mapa-expansion.png" alt="Mapa de expansión Dog Haus en México" className="max-w-2xl w-full rounded-2xl shadow-lg" />
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {[
              { city: 'Mérida', date: 'Jun–Jul 2026' },
              { city: 'CDMX', date: 'Sep–Oct 2026' },
              { city: 'Tijuana', date: 'Dic 2026' },
              { city: 'Riviera Maya', date: 'Mar 2027' },
              { city: 'Monterrey', date: 'Jun 2027' },
            ].map((item) => (
              <motion.div key={item.city} variants={fadeUp} className="bg-card border border-border/60 rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 group hover:glow-primary">
                <MapPin className="h-6 w-6 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-xl">{item.city}</p>
                <p className="text-primary text-[10px] font-bold uppercase tracking-[0.15em] mt-1">{item.date}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* DOS FORMAS DE INVERTIR                       */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">Tú Eliges</p>
              <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">DOS FORMAS <span className="text-gradient-gold">DE INVERTIR</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-6">
              <div className="bg-card border border-primary/25 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 glow-primary relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">Popular</div>
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-2">SOCIO ACCIONISTA</h3>
                <p className="text-accent text-sm font-bold mb-4">Desde $200,000 MXN</p>
                <ul className="space-y-2.5 mb-6">
                  {['Hasta 22% rendimiento anual estimado', 'Sin operar el negocio', '1% mensual preferente + renta variable 10%*', 'Flujo mensual', 'Acciones Serie B del Fondo HAK 1', '20 acciones mínimo'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="text-foreground/90 text-base">{t}</span>
                    </li>
                  ))}
                </ul>
                <Button onClick={scrollToForm} className="w-full bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full py-5 text-base font-bold transition-all duration-300 hover:scale-[1.02]">
                  Hablar con un asesor <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="bg-card border border-accent/20 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
                  <Building2 className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-2">DESDE 13.5 M A 15M</h3>
                <p className="text-accent text-sm font-bold mb-4">$13 – $15 Millones MXN</p>
                <ul className="space-y-2.5 mb-6">
                  {['100% propiedad de la unidad', 'Hasta 35% rendimiento anual estimado', 'Operación opcional por HAK Capital', 'Contrato de franchise exclusivo', 'Ideal para inversionistas/empresarios experimentados'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-accent flex-shrink-0" />
                      <span className="text-foreground/90 text-base">{t}</span>
                    </li>
                  ))}
                </ul>
                <Button onClick={scrollToForm} variant="outline" className="w-full border-accent/40 hover:border-accent/60 rounded-full py-5 text-base font-bold transition-all duration-300 hover:scale-[1.02]">
                  Hablar con un asesor <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* JAKE PAUL — PALANCA DE MARKETING              */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">Palanca de Crecimiento en Marketing</p>
              <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">Jake Paul: socio, inversionista <span className="text-gradient-primary">y motor de ventas.</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="bg-card border border-border/60 rounded-2xl p-8 md:p-10 transition-all duration-300 hover:border-primary/20">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div className="flex justify-center">
                  <div className="relative">
                    <img src={jakePaulChef} alt="Jake Paul — Socio e Inversionista Dog Haus" className="w-full max-w-sm rounded-2xl" width={500} height={500} />
                    <div className="absolute -bottom-3 -right-3 bg-accent text-accent-foreground px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                      Socio &amp; Board of Directors
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-muted-foreground text-base leading-relaxed">
                    <strong className="text-foreground">Jake Paul</strong> — boxeador, empresario y creador de contenido con <strong className="text-accent text-lg">69 millones de seguidores</strong> — no solo presta su nombre: <strong className="text-foreground">es socio e inversionista de Dog Haus</strong>. Firmó para abrir <strong className="text-foreground">25 locales</strong> y se unió al <strong className="text-foreground">Board of Directors</strong>.
                  </p>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    Su alcance digital convierte cada publicación en tráfico real a los restaurantes. Más visibilidad = más clientes = <strong className="text-foreground">mejores ventas por unidad</strong>.
                  </p>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    {[
                      { num: '69M', label: 'Seguidores totales' },
                      { num: '25', label: 'Locales firmados' },
                      { num: '3', label: 'Ya abiertos (TX)' },
                    ].map((item) => (
                      <div key={item.label} className="bg-secondary/50 border border-border/40 rounded-xl p-3 text-center transition-all duration-300 hover:-translate-y-1 hover:border-accent/20">
                        <p className="text-xl font-bold text-gradient-gold font-mono-nums">{item.num}</p>
                        <p className="text-muted-foreground text-[10px] mt-1">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Video Dog Haus */}
      <section className="py-10 bg-background">
        <div className="container mx-auto px-4 max-w-lg">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <video
              src="/video-doghaus-2.mp4"
              controls
              playsInline
              preload="metadata"
              className="w-full rounded-2xl border border-border/40 shadow-lg"
            />
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* RENDIMIENTO PROYECTADO + COMPARATIVA          */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14 bg-card/20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Tagline arriba */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-8">
            <p className="text-foreground/80 text-lg md:text-xl font-semibold max-w-2xl mx-auto">No inviertes en un restaurante cualquiera. <strong className="text-accent">Es una franquicia con 15 años de resultados.</strong></p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Fondo HAK 1</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-4xl md:text-5xl font-bold">RENDIMIENTO <span className="text-gradient-gold">PROYECTADO</span></motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-sm md:text-base mt-3 uppercase tracking-wide font-semibold">Rendimiento mensual y pago anual de utilidades</motion.p>
          </motion.div>

          {/* Rendimiento Total highlight */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="max-w-md mx-auto mb-12">
            <div className="bg-card border border-accent/30 glow-gold rounded-2xl p-8 text-center">
              <div className="h-12 w-12 rounded-xl bg-primary/8 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <p className="text-muted-foreground text-xs uppercase tracking-[0.15em] font-semibold mb-3">Rendimiento Total</p>
              <p className="text-5xl font-bold mb-1 font-mono-nums text-gradient-gold">hasta 22%</p>
              <span className="text-muted-foreground text-sm font-bold">ANUAL</span>
            </div>
          </motion.div>

          {/* Subscription-style investment cards */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 mx-auto mb-10">
            {[
              { amount: '$200,000', label: 'MXN', annual: '$44,000', monthly: '$2,000', variable: '$20,000' },
              { amount: '$500,000', label: 'MXN', annual: '$110,000', monthly: '$5,000', variable: '$50,000', popular: true },
              { amount: '$1,000,000', label: 'MXN', annual: '$220,000', monthly: '$10,000', variable: '$100,000' },
            ].map((plan) => (
              <motion.div key={plan.amount} variants={fadeUp} className={`perspective-card`}>
                <div className={`bg-card border rounded-2xl p-8 text-center transition-all duration-500 hover:-translate-y-3 relative overflow-hidden ${plan.popular ? 'border-primary/40 glow-primary scale-[1.03] gradient-border-animated' : 'border-border/60 hover:border-primary/20'}`}>
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold py-1.5 uppercase tracking-wider">Más popular</div>
                )}
                <div className={plan.popular ? 'mt-4' : ''}>
                  <p className="text-muted-foreground text-xs uppercase tracking-[0.15em] font-semibold mb-2">Inversión</p>
                  <p className="text-3xl md:text-4xl font-bold text-foreground font-mono-nums">{plan.amount}</p>
                  <p className="text-muted-foreground text-sm font-bold mb-6">{plan.label}</p>
                  
                  <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 mb-4">
                    <p className="text-accent text-xs uppercase tracking-wider font-bold mb-1">Rendimiento anual 22%</p>
                    <p className="text-3xl font-bold text-gradient-gold font-mono-nums">{plan.annual}</p>
                    <p className="text-muted-foreground text-xs mt-1">MXN estimado al año</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">1% mensual preferente</p>
                      <p className="text-foreground font-bold font-mono-nums text-sm mt-0.5">{plan.monthly}</p>
                    </div>
                    <div className="bg-accent/5 border border-accent/10 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Renta variable 10%*</p>
                      <p className="text-foreground font-bold font-mono-nums text-sm mt-0.5">{plan.variable}</p>
                    </div>
                  </div>
                  
                  <Button onClick={scrollToForm} className="w-full mt-6 bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full py-5 text-sm font-bold transition-all duration-300 hover:scale-[1.02]">
                    Hablar con un asesor <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Financing CTA */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="max-w-2xl mx-auto">
            <div className="bg-[hsl(45,100%,51%)] rounded-2xl p-6 md:p-8 text-center shadow-lg">
              <p className="text-black text-lg md:text-xl font-black uppercase tracking-wide mb-4">COTIZA NUESTRAS OPCIONES DE FINANCIAMIENTO</p>
              <Button onClick={scrollToForm} size="lg" className="bg-black hover:bg-black/80 text-white rounded-full px-10 py-5 text-base font-bold transition-all duration-300 hover:scale-[1.02]">
                HABLAR CON UN ASESOR <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>


          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mt-10">
            <Button onClick={scrollToForm} className="bg-gradient-cta hover:opacity-90 text-primary-foreground px-8 py-5 rounded-full text-base font-bold glow-primary transition-all duration-300 hover:scale-[1.02]">
              Hablar con un asesor <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* NOTA DE TRANSPARENCIA                        */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="flex items-start gap-4 bg-card/50 border border-border/40 rounded-xl p-5">
            <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-muted-foreground text-sm leading-relaxed">
              <strong className="text-foreground">Transparencia total:</strong> Estás participando en negocios reales que generan flujo a través de ventas. Rendimiento basado en desempeño operativo. Estructura legal bajo la <strong className="text-foreground">Ley General de Sociedades Mercantiles</strong>.
            </p>
          </motion.div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════ */}
      {/* CUÁNDO RECIBES DINERO — SIMPLIFICADO          */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="bg-card border border-accent/20 rounded-2xl p-8 md:p-10 text-center">
            <Clock className="h-8 w-8 text-accent mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">¿CUÁNDO <span className="text-gradient-gold">RECIBES DINERO?</span></h2>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mx-auto">
              Tu flujo comienza <strong className="text-foreground">desde el primer mes de operación</strong> de la primera unidad, <strong className="text-foreground">Junio 2026</strong>. No esperas a que abran todas — cada tienda que abre genera rendimientos para ti.
            </p>
          </motion.div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════ */}
      {/* CALCULADORA INTERACTIVA                      */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-10">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">Tu proyección real</p>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">¿Cuánto generaría tu capital <span className="text-gradient-gold">en Fondo HAK 1?</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="bg-card border border-accent/20 rounded-2xl p-8 md:p-10">
              {/* Slider */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-sm font-semibold">Tu inversión</Label>
                  <span className="text-2xl font-bold text-accent font-mono-nums">{formatMXN(calcAmount)} <span className="text-sm text-muted-foreground font-normal">MXN</span></span>
                </div>
                <Slider
                  value={[calcAmount]}
                  onValueChange={(v) => setCalcAmount(v[0])}
                  min={200000}
                  max={5000000}
                  step={50000}
                  className="mt-2"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>$200,000</span>
                  <span>$5,000,000</span>
                </div>
              </div>

              {/* Results table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-secondary/30 rounded-lg p-4">
                  <span className="text-sm text-muted-foreground">Pagaré Bancario (3.4%)</span>
                  <span className="text-lg font-bold text-muted-foreground font-mono-nums">{formatMXN(pagareAnnual)} <span className="text-xs font-normal">al año</span></span>
                </div>
                <div className="flex items-center justify-between bg-secondary/30 rounded-lg p-4">
                  <span className="text-sm text-muted-foreground">Fondos de Deuda (6.0%)</span>
                  <span className="text-lg font-bold text-muted-foreground font-mono-nums">{formatMXN(fondosDeudaAnnual)} <span className="text-xs font-normal">al año</span></span>
                </div>
                <div className="flex items-center justify-between bg-secondary/30 rounded-lg p-4">
                  <span className="text-sm text-muted-foreground">CETES (7.5%)</span>
                  <span className="text-lg font-bold text-muted-foreground font-mono-nums">{formatMXN(cetesAnnual)} <span className="text-xs font-normal">al año</span></span>
                </div>
                <div className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-lg p-4">
                  <span className="text-sm font-semibold text-foreground">Fondo HAK 1 (hasta 22%)</span>
                  <span className="text-xl font-bold text-accent font-mono-nums">{formatMXN(hakAnnual)} <span className="text-xs font-normal">al año</span></span>
                </div>
                <div className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-lg p-4 mt-2">
                  <span className="text-sm font-semibold text-foreground">Diferencia vs CETES a 5 años</span>
                  <span className="text-xl font-bold text-accent font-mono-nums">+{formatMXN(diffYear5)}</span>
                </div>
              </div>

              <div className="text-center mt-8">
                <Button onClick={scrollToForm} className="bg-gradient-cta hover:opacity-90 text-primary-foreground px-8 py-5 rounded-full text-base font-bold glow-primary transition-all duration-300 hover:scale-[1.02]">
                  → Quiero hablar con un asesor
                </Button>
                <p className="text-muted-foreground text-xs mt-3">Te contactamos en menos de 24 horas</p>
              </div>

              <p className="text-muted-foreground/50 text-[10px] text-center mt-4">
                Proyección basada en rendimiento estimado. El rendimiento real depende del desempeño operativo de las unidades.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>



      {/* ═══════════════════════════════════════════ */}
      {/* URGENCIA                                     */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14 bg-card/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center">
            <Lock className="h-8 w-8 text-accent mx-auto mb-4" />
            <h3 className="text-2xl md:text-3xl font-bold mb-3">CAPITAL LIMITADO</h3>
            <p className="text-muted-foreground text-base leading-relaxed max-w-xl mx-auto">
              Se está levantando capital <strong className="text-foreground">únicamente para las primeras 5 unidades</strong>. Una vez asignados los cupos, no se abrirá nueva ronda en esta etapa.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* FORMULARIO                                   */}
      {/* ═══════════════════════════════════════════ */}
      <section id="formulario" className="py-14 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>

            {/* Social proof band */}
            <motion.div variants={fadeUp} className="mb-8 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3 text-center">
              <span className="inline-flex items-center gap-2 text-sm text-foreground/90">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <span className="text-xs sm:text-sm"><strong>73 personas</strong> solicitaron información esta semana · Apertura Mérida: Junio 2026</span>
              </span>
            </motion.div>

            {submitted ? (
              /* ─── Estado de confirmación ─── */
              <motion.div variants={fadeUp} className="bg-card border border-primary/30 rounded-2xl p-10 md:p-14 text-center max-w-lg mx-auto">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-3">¡Listo! Ya recibimos tu solicitud.</h3>
                <p className="text-muted-foreground text-base leading-relaxed mb-6">
                  Un asesor de HAK Capital te contactará en las próximas 24 horas. Revisa también tu bandeja de entrada.
                </p>
                <a href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, acabo de solicitar información sobre la inversión en Dog Haus.')}`} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full px-8 py-5 text-base font-bold transition-all duration-300 hover:scale-[1.02]">
                    Escribir por WhatsApp ahora <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
              </motion.div>
            ) : (
              /* ─── Layout 2 columnas ─── */
              <div className="grid md:grid-cols-5 gap-8 items-start">
                {/* Columna izquierda — 40% */}
                <motion.div variants={fadeUp} className="md:col-span-2 space-y-6">
                  <div>
                    <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">Fondo HAK 1 — Cupos Limitados</p>
                    <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                      Aparta tu lugar antes de que cierren los cupos.
                    </h2>
                    <p className="text-muted-foreground text-base mt-4 leading-relaxed">
                      Un asesor de HAK Capital te contacta en menos de 24 horas con el contrato de inversión y toda la documentación.
                    </p>
                  </div>

                  <ul className="space-y-2.5">
                    {[
                      'Hasta 22% de rendimiento anual estimado',
                      '1% mensual preferente — cobras antes que los operadores',
                      'Sin operar — HAK Capital gestiona todo',
                      'Acciones revendibles desde el mes 24',
                      'Estructura legal SAPI de CV',
                      'Reportes trimestrales por sucursal',
                      'Proceso 100% remoto — invierte desde donde estés',
                      'Primer flujo estimado: julio 2026',
                    ].map((text) => (
                      <li key={text} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-foreground/80 text-sm">{text}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-border/30 pt-4">
                    <p className="text-muted-foreground text-[11px]">
                      Mínimo: $200,000 MXN · 20 acciones Serie B · Inversionistas calificados
                    </p>
                  </div>
                </motion.div>

                {/* Columna derecha — 60% */}
                <motion.div variants={fadeUp} className="md:col-span-3">
                  <div className="bg-card border border-border/60 rounded-2xl p-8 glow-primary">
                    <h3 className="text-xl font-bold mb-1 text-center">Hablar con un asesor</h3>
                    <p className="text-muted-foreground text-xs text-center mb-6">Confidencial · Sin compromiso · Respuesta en 24h</p>

                    <form onSubmit={handleSubmit} data-fb-no-track className="space-y-4">
                      <div>
                        <Label htmlFor="nombre" className="text-sm font-semibold">Nombre completo</Label>
                        <Input id="nombre" placeholder="Tu nombre completo" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="mt-1.5 bg-secondary border-border/60 h-12 rounded-xl" />
                        {errors.nombre && <p className="text-destructive text-xs mt-1">{errors.nombre}</p>}
                      </div>

                      <div>
                        <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                        <Input id="email" type="email" placeholder="tu@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 bg-secondary border-border/60 h-12 rounded-xl" />
                        {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                      </div>

                      <div>
                        <Label htmlFor="telefono" className="text-sm font-semibold">Teléfono (10 dígitos)</Label>
                        <Input id="telefono" placeholder="55 1234 5678" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value.replace(/\D/g, '').slice(0, 10) })} className="mt-1.5 bg-secondary border-border/60 h-12 rounded-xl" />
                        {errors.telefono && <p className="text-destructive text-xs mt-1">{errors.telefono}</p>}
                      </div>

                      <div>
                        <Label className="text-sm font-semibold">Monto de inversión</Label>
                        <Select onValueChange={(v) => setForm({ ...form, monto: v })}>
                          <SelectTrigger className="mt-1.5 bg-secondary border-border/60 h-12 rounded-xl">
                            <SelectValue placeholder="Selecciona un rango" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="200k-500k">$200,000 – $500,000 MXN</SelectItem>
                            <SelectItem value="500k-1M">$500,000 – $1,000,000 MXN</SelectItem>
                            <SelectItem value="1M-3M">$1,000,000 – $3,000,000 MXN</SelectItem>
                            <SelectItem value="3M+">$3,000,000 MXN o más</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.monto && <p className="text-destructive text-xs mt-1">{errors.monto}</p>}
                      </div>

                      <Button type="submit" disabled={loading} className="w-full shimmer-btn bg-gradient-cta hover:opacity-90 text-primary-foreground text-base py-6 rounded-full font-bold pulse-glow transition-all duration-300 hover:scale-[1.02]">
                        {loading ? 'Enviando...' : '→ Quiero invertir — Recibir información completa'} <ArrowRight className="ml-2 h-5 w-5 flex-shrink-0" />
                      </Button>

                      <p className="text-center text-muted-foreground/60 text-[11px]">
                        🔒 Sin compromiso · Respuesta en 24h · HAK Capital no comparte tus datos
                      </p>
                      <p className="text-center text-muted-foreground/40 text-[10px]">
                        73 personas solicitaron información esta semana · Apertura Mérida: Junio 2026
                      </p>
                    </form>
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══════════════════════════════════════════ */}
      {/* FAQ — AL FINAL                               */}
      {/* ═══════════════════════════════════════════ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Resuelve tus Dudas</p>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">PREGUNTAS <span className="text-gradient-primary">FRECUENTES</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-3">
              {faqItems.map((item, i) => (
                <div key={i}>
                  <details open={item.defaultOpen} className="group bg-card border border-border/60 rounded-xl overflow-hidden transition-all duration-300 hover:border-primary/20">
                    <summary className="flex items-center justify-between cursor-pointer px-6 py-5 text-foreground font-semibold text-base list-none">
                      <span>{item.q}</span>
                      <span className="text-primary text-xl leading-none transition-transform duration-300 group-open:rotate-45 flex-shrink-0 ml-4">+</span>
                    </summary>
                    <div className="px-6 pb-5 text-muted-foreground text-base leading-relaxed whitespace-pre-line border-t border-border/30 pt-4">
                      {item.a}
                    </div>
                  </details>
                  {/* CTA after question 4 */}
                  {i === 3 && (
                    <div className="my-4 text-center">
                      <Button onClick={scrollToForm} className="bg-gradient-cta hover:opacity-90 text-primary-foreground px-8 py-4 rounded-full text-sm font-bold glow-primary transition-all duration-300 hover:scale-[1.02]">
                        ¿Ya tienes todo claro? → Hablar con un asesor <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-14 border-t border-border/30 pb-24 md:pb-14">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 mb-3">
            <span className="text-lg sm:text-xl font-bold">HAK CAPITAL</span>
            <span className="text-muted-foreground/40 hidden sm:inline">×</span>
            <span className="text-lg sm:text-xl font-bold">DOG HAUS BIERGARTEN</span>
          </div>
          <p className="text-muted-foreground text-sm mb-4">Inversión en franquicias premium — México 2026</p>
          <a href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, me interesa invertir en Dog Haus.')}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">
            WhatsApp: +52 {WHATSAPP}
          </a>
          <p className="text-muted-foreground/30 text-xs mt-6 max-w-lg mx-auto">
            © {new Date().getFullYear()} HAK Capital & Brand Management. Información exclusiva para Inversionistas Calificados.
          </p>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════ */}
      {/* STICKY BOTTOM BAR                            */}
      {/* ═══════════════════════════════════════════ */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t border-border/40 px-4 py-2.5">
        <div className="container mx-auto flex items-center justify-between gap-3 max-w-4xl">
          <span className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-accent" /> Solo 5 cupos · Hasta 22% anual
          </span>
          <div className="flex items-center gap-2">
            <Button onClick={scrollToForm} size="sm" className="bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full text-xs px-4 py-2">
              Hablar con un asesor
            </Button>
            <a href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, me interesa invertir en Dog Haus.')}`} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline" className="rounded-full text-xs px-3 py-2 border-border">
                💬 WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/* FLOATING WHATSAPP BUTTON                     */}
      {/* ═══════════════════════════════════════════ */}
      <a
        href={`https://wa.me/52${WHATSAPP}?text=${encodeURIComponent('Hola, me interesa invertir en Dog Haus.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-16 right-4 z-50 flex items-center gap-2 bg-[#25D366] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 float-subtle"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="text-sm font-bold hidden sm:inline">Hablar ahora</span>
      </a>
    </div>
  );
};

export default Landing2;
