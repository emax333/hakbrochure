import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, MapPin, Users, Building2, Shield,
  DollarSign, Briefcase, Eye, FileText,
  MessageCircle, CalendarClock, ChevronRight, X,
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import MetaPixel from '@/components/MetaPixel';
import { useLeadContext } from '@/hooks/useLeadContext';
import { trackBrochureEvent } from '@/lib/brochureAnalytics';
import {
  hakBrochure, cityStatusLabel, formatMXN, formatMXNShort,
  calculateSimulator, calculateFinancing, clampShares,
  scenarioLabel, type Scenario,
} from '@/config/hakBrochure';
import dogHausInterior from '@/assets/doghaus-interior.jpg';
import jakePaulChef from '@/assets/jake-paul-chef.png';
import heroFoodAsset from '@/assets/hero-doghaus-food.png.asset.json';
import doghausIntroPoster from '@/assets/doghaus-intro-poster.jpg.asset.json';
import doghausVideo2Poster from '@/assets/doghaus-video2-poster.jpg.asset.json';

/* ─────────────────────────────────────────────────────────
   Paleta local de esta página (no toca los tokens globales
   que usan las demás landings). Negro carbón + blanco cálido
   ya viven en --background/--foreground. Verde HAK (acento
   financiero) reutiliza --primary. Rojo Dog Haus es un acento
   de marca, usado con moderación y solo aquí.
───────────────────────────────────────────────────────── */
const DOGHAUS_RED = '#C8283F';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
};
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/* ─── WhatsApp helper ─── */
function buildWaLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, '');
  const withLada = digits.startsWith('52') ? digits : `52${digits}`;
  return `https://wa.me/${withLada}?text=${encodeURIComponent(text)}`;
}

const INTEREST_OPTIONS = [
  { key: 'flujo', label: 'Generar flujo sin operar', followUp: 'Veamos cómo se estructura la distribución mensual y el ajuste anual.' },
  { key: 'franquicias', label: 'Participar en franquicias', followUp: 'Veamos cómo participas en la expansión sin operar una sucursal.' },
  { key: 'diversificar', label: 'Diversificar en empresas privadas', followUp: 'Veamos cómo funciona el portafolio objetivo de cinco ciudades.' },
  { key: 'unidad_completa', label: 'Evaluar una alternativa a comprar una unidad completa', followUp: 'Comparemos una participación desde $312,500 contra una franquicia de $13.5 a $15 millones.' },
] as const;

const FAQ_ITEMS = [
  { q: '¿Qué tipo de inversión es?', a: 'Es una participación privada mediante acciones Serie B del vehículo societario correspondiente a Fondo HAK 1.' },
  { q: '¿Qué estoy adquiriendo?', a: 'Acciones con derechos económicos y corporativos definidos en los documentos aplicables.' },
  { q: '¿En cuántas unidades participo?', a: 'La estrategia contempla un portafolio objetivo inicial de cinco unidades.' },
  { q: '¿Tengo que operar un restaurante?', a: 'No. HAK coordina el desarrollo y operación cotidiana.' },
  { q: '¿Qué significa rendimiento preferente?', a: 'Es la prioridad económica establecida para los accionistas Serie B después de cubrir gastos, obligaciones y reservas, conforme a los documentos corporativos.' },
  { q: '¿El 1% mensual es adicional al 22%?', a: 'No. El 1% mensual forma parte del resultado anual proyectado.' },
  { q: '¿Cuándo se proyecta el inicio de pagos?', a: `El objetivo es ${hakBrochure.targetDistributionStart}, cuando existan ${hakBrochure.distributionTriggerUnits} unidades operando, flujo disponible y condiciones para distribuir.` },
  { q: '¿El rendimiento está garantizado?', a: 'No. Las cifras son proyecciones sujetas al desempeño real.' },
  { q: '¿Puedo vender mis acciones?', a: 'La transmisión depende de los estatutos, contratos, autorizaciones, derechos de preferencia y existencia de comprador.' },
  { q: '¿Son heredables?', a: 'Las acciones pueden formar parte de una sucesión conforme a la documentación y legislación aplicables.' },
  { q: '¿Existe liquidez diaria?', a: 'No es un instrumento bursátil y no tiene liquidez diaria.' },
  { q: '¿Qué impuestos aplican?', a: 'Depende del tipo de distribución y situación fiscal del inversionista. Debe revisarse con un contador.' },
  { q: '¿Qué ocurre si una apertura se retrasa?', a: 'El calendario y las distribuciones pueden modificarse. El asesor debe explicar el impacto actualizado.' },
  { q: '¿Qué documentación puedo revisar?', a: 'Estatutos, contrato de suscripción, títulos accionarios, política de distribución, proyecciones, uso de recursos y demás expediente aplicable.' },
];

const Landing3_1 = () => {
  const lead = useLeadContext();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 80, damping: 30 });

  const [scrolled, setScrolled] = useState(false);
  const [stage, setStage] = useState(1);

  const [interest, setInterest] = useState<string | null>(null);
  const [shares, setShares] = useState<number>(hakBrochure.minimumShares);
  const [scenario, setScenario] = useState<Scenario>('objetivo');
  const [paymentMode, setPaymentMode] = useState<'contado' | 'financiamiento'>('contado');
  const [evidenceTab, setEvidenceTab] = useState<'doghaus' | 'hak' | 'portafolio' | 'numeros' | 'estructura'>('estructura');
  const [expandedCity, setExpandedCity] = useState<string | null>(null);

  const [precallCapital, setPrecallCapital] = useState<string | null>(null);
  const [precallGoal, setPrecallGoal] = useState<string | null>(null);
  const [precallHorizon, setPrecallHorizon] = useState<string | null>(null);

  const calculatorTouched = useRef(false);

  const advisorPhone = lead.telefonoAsesor || hakBrochure.whatsappNumber;
  const advisorLabel = lead.asesor ? `Continuar con ${lead.asesor} por WhatsApp` : 'Hablar con un asesor';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const doc = document.documentElement;
      const pct = doc.scrollHeight > doc.clientHeight
        ? window.scrollY / (doc.scrollHeight - doc.clientHeight)
        : 0;
      setStage(pct > 0.75 ? 4 : pct > 0.5 ? 3 : pct > 0.22 ? 2 : 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // noindex — página privada para leads registrados
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, []);

  useEffect(() => {
    trackBrochureEvent(lead.nombre ? 'personalized_brochure_viewed' : 'brochure_viewed', {
      utm_source: lead.utmSource,
      utm_campaign: lead.utmCampaign,
    }, lead);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead.visitorId]);

  const sim = useMemo(() => calculateSimulator(shares, scenario), [shares, scenario]);
  const fin = useMemo(() => calculateFinancing(shares), [shares]);

  const openWa = (text: string, event: Parameters<typeof trackBrochureEvent>[0]) => {
    trackBrochureEvent(event, { whatsappClicked: true }, lead);
    window.open(buildWaLink(advisorPhone, text), '_blank', 'noopener,noreferrer');
  };

  const openCalendar = (event: Parameters<typeof trackBrochureEvent>[0]) => {
    trackBrochureEvent(event, { calendarClicked: true }, lead);
    if (hakBrochure.calendarUrl) {
      window.open(hakBrochure.calendarUrl, '_blank', 'noopener,noreferrer');
    } else {
      openWa('Hola, ya revisé el brochure de Fondo HAK 1 y me gustaría agendar una sesión privada.', event);
    }
  };

  const requestDocument = (doc: string) => {
    trackBrochureEvent('document_requested', { documentRequested: true, doc }, lead);
    openWa(`Hola, después de revisar el brochure de Fondo HAK 1 me gustaría solicitar: ${doc}.`, 'document_requested');
  };

  const selectInterest = (key: string) => {
    setInterest(key);
    trackBrochureEvent('interest_selected', { interest: key }, lead);
  };

  const handleSharesInput = (value: number) => {
    if (!calculatorTouched.current) {
      calculatorTouched.current = true;
      trackBrochureEvent('calculator_started', {}, lead);
    }
    const clamped = clampShares(value);
    setShares(clamped);
    trackBrochureEvent('shares_changed', { shares: clamped, investmentAmount: clamped * hakBrochure.sharePrice }, lead);
  };

  const selectScenario = (s: Scenario) => {
    setScenario(s);
    trackBrochureEvent('scenario_selected', { scenario: s }, lead);
  };

  const selectPaymentMode = (m: 'contado' | 'financiamiento') => {
    setPaymentMode(m);
    trackBrochureEvent('payment_mode_selected', { paymentMode: m }, lead);
  };

  const interestFollowUp = interest ? INTEREST_OPTIONS.find((o) => o.key === interest)?.followUp : null;

  const headline = lead.nombre
    ? `${lead.nombre.toUpperCase()}, TU CAPITAL PUEDE PARTICIPAR EN CINCO RESTAURANTES.`
    : 'TU CAPITAL PUEDE PARTICIPAR EN CINCO RESTAURANTES.';

  const stageLabels = ['Entiende', 'Calcula', 'Verifica', 'Agenda'];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative pb-16 md:pb-0">
      <MetaPixel />

      {/* Scroll progress */}
      <motion.div className="fixed top-0 left-0 right-0 h-[2px] bg-primary z-[60] origin-left" style={{ scaleX }} />

      {/* ── Barra superior privada ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-background/90 backdrop-blur-xl border-b border-border/40' : 'bg-background/40 backdrop-blur-sm'}`}>
        <div className="container mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex flex-col leading-tight">
            <span className="text-xs md:text-sm font-bold tracking-wider" style={{ fontFamily: 'Bebas Neue' }}>HAK CAPITAL · FONDO HAK 1</span>
            <span className="hidden md:inline text-[10px] uppercase tracking-[0.2em] text-primary font-semibold">Brochure privado para inversionistas registrados</span>
          </div>
          <div className="hidden md:flex items-center gap-2">
            {stageLabels.map((label, i) => (
              <span key={label} className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-full border ${stage === i + 1 ? 'border-primary text-primary bg-primary/10' : 'border-border/40 text-muted-foreground'}`}>
                {i + 1}. {label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openWa('Hola, tengo una duda sobre Fondo HAK 1.', 'whatsapp_clicked')} className="text-[11px] md:text-xs font-semibold text-foreground/85 hover:text-primary transition-colors flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{advisorLabel}</span>
            </button>
            <button onClick={() => openCalendar('calendar_clicked')} className="text-[11px] md:text-xs font-bold bg-primary text-primary-foreground px-3 py-1.5 rounded-full flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" /> Agendar
            </button>
          </div>
        </div>
      </nav>

      {/* ═══ 2. HERO POST-REGISTRO ═══ */}
      <section className="relative min-h-[92vh] flex items-center pt-20 pb-10 overflow-hidden">
        <div aria-hidden className="absolute inset-0 z-0" style={{ backgroundImage: `url(${heroFoodAsset.url})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
          <div className="absolute inset-0 bg-background/75" />
        </div>
        <div className="relative z-10 container mx-auto px-4">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center max-w-6xl mx-auto">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-[11px] md:text-xs font-bold mb-4">
                Fondo HAK 1 · Ronda activa · Socios Fundadores
              </motion.p>
              <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.4rem] font-bold leading-[1.02] mb-4">
                {headline}<br />
                <span className="text-primary">Sin que tú tengas que operar uno.</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-foreground/80 text-base md:text-lg max-w-xl mb-3">
                Ya solicitaste información. Aquí puedes revisar cómo funciona Fondo HAK 1, calcular una participación y preparar tus preguntas antes de hablar con tu asesor.
              </motion.p>
              <motion.p variants={fadeUp} className="text-foreground/70 text-sm md:text-base max-w-xl mb-6">
                Participa como socio accionista Serie B en el portafolio objetivo Dog Haus México, desde <strong className="text-foreground">{formatMXN(hakBrochure.minimumInvestment)}</strong> y sin encargarte de la operación cotidiana.
              </motion.p>

              <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7 max-w-xl">
                {[
                  { n: String(hakBrochure.portfolioTargetUnits), s: 'unidades objetivo' },
                  { n: String(hakBrochure.minimumShares), s: 'acciones mínimas' },
                  { n: formatMXNShort(hakBrochure.minimumInvestment), s: 'participación inicial' },
                  { n: `Hasta ${hakBrochure.targetTotalRate * 100}%`, s: 'anual proyectado' },
                ].map((it) => (
                  <div key={it.s} className="bg-card/60 border border-border/40 rounded-xl p-3 text-center">
                    <p className="text-lg md:text-xl font-bold text-primary font-mono-nums">{it.n}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide mt-0.5 leading-tight">{it.s}</p>
                  </div>
                ))}
              </motion.div>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <button onClick={() => { scrollToId('simulador'); trackBrochureEvent('hero_calculator_clicked', {}, lead); }} className="bg-primary text-primary-foreground font-bold text-sm px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity">
                  Calcular mi participación
                </button>
                <button onClick={() => openCalendar('hero_calendar_clicked')} className="border border-foreground/25 text-foreground font-semibold text-sm px-6 py-3.5 rounded-full hover:bg-foreground/5 transition-colors">
                  Agendar mi sesión privada
                </button>
                <button onClick={() => openWa('Hola, ya revisé el brochure de Fondo HAK 1 y quiero continuar por WhatsApp.', 'hero_whatsapp_clicked')} className="text-primary font-semibold text-sm px-4 py-3.5 flex items-center gap-1.5">
                  Continuar por WhatsApp <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
              <motion.p variants={fadeUp} className="text-[11px] text-muted-foreground mt-4 max-w-md">
                Rendimientos y distribuciones variables, sujetos al desempeño real, flujo disponible y documentos aplicables.
              </motion.p>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative">
              <div className="rounded-2xl overflow-hidden border border-border/40 shadow-2xl">
                <img src={dogHausInterior} alt="Dog Haus — operación en sitio" className="w-full h-64 md:h-80 object-cover" loading="lazy" />
              </div>
              <div className="absolute -bottom-6 -left-4 md:-left-8 bg-card border border-border/60 rounded-xl p-5 shadow-xl max-w-[240px]">
                <p className="text-[10px] uppercase tracking-wider text-primary font-bold mb-2">Tu punto de partida</p>
                <p className="text-foreground font-semibold text-sm">{hakBrochure.minimumShares} acciones Serie B</p>
                <p className="text-foreground font-semibold text-sm">{formatMXN(hakBrochure.minimumInvestment)}</p>
                <p className="text-foreground/70 text-xs mt-1">Portafolio objetivo de {hakBrochure.portfolioTargetUnits} unidades</p>
                <p className="text-foreground/70 text-xs">Operación directa requerida: <strong className="text-foreground">ninguna</strong></p>
                <button onClick={() => scrollToId('simulador')} className="mt-3 text-[11px] font-bold text-primary flex items-center gap-1">
                  Ver mi escenario <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 3. CONFIRMACIÓN DEL INTERÉS ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-8">
              Antes de continuar, ¿qué te interesó más del modelo?
            </motion.h2>
            <motion.div variants={fadeUp} className="grid sm:grid-cols-2 gap-3">
              {INTEREST_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => selectInterest(opt.key)}
                  className={`text-left rounded-xl border p-4 transition-all ${interest === opt.key ? 'border-primary bg-primary/10' : 'border-border/50 bg-card hover:border-primary/30'}`}
                >
                  <span className="text-foreground font-semibold text-sm">{opt.label}</span>
                </button>
              ))}
            </motion.div>
            <AnimatePresence>
              {interestFollowUp && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-center text-primary text-sm font-medium mt-6">
                  {interestFollowUp}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 4. REENCUADRE ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs font-bold text-center mb-3">La pregunta que cambia todo</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-bold text-center mb-8 leading-tight">
              ¿Quieres una inversión…<br />o quieres otro empleo?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-foreground/85 text-base md:text-lg text-center leading-relaxed mb-6">
              Comprar una franquicia completa puede requerir entre {formatMXN(hakBrochure.fullFranchiseMinimum)} y {formatMXN(hakBrochure.fullFranchiseMaximum)}. Pero el capital es solo el principio.
            </motion.p>
            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8 max-w-xl mx-auto">
              {['Ubicación', 'Construcción', 'Nómina', 'Proveedores', 'Inventarios', 'Marketing', 'Supervisión', 'Operación diaria'].map((t) => (
                <span key={t} className="text-[11px] text-foreground/75 bg-secondary/40 border border-border/30 rounded-full px-2.5 py-1.5 text-center">{t}</span>
              ))}
            </motion.div>
            <motion.blockquote variants={fadeUp} className="border-l-2 border-primary pl-5 py-1 max-w-xl mx-auto italic text-foreground/90 text-base">
              "Un restaurante puede ser un gran negocio. Pero si depende de tu presencia, también puede convertirse en un segundo empleo."
            </motion.blockquote>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 text-sm mt-8">
              Fondo HAK 1 propone una forma distinta de participar.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 5. COMPARACIÓN ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} onViewportEnter={() => trackBrochureEvent('comparison_viewed', {}, lead)}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Dos maneras de entrar a la industria</motion.h2>
            <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-5">
              <div className="bg-card border border-border/60 rounded-2xl p-7">
                <Building2 className="h-6 w-6 text-muted-foreground mb-4" />
                <h3 className="text-xl font-bold mb-1">Franquicia completa</h3>
                <p className="text-foreground/70 text-sm mb-4">{formatMXN(hakBrochure.fullFranchiseMinimum)} – {formatMXN(hakBrochure.fullFranchiseMaximum)}</p>
                <ul className="space-y-2">
                  {['Una sola unidad', 'Concentración de capital', 'Supervisión directa', 'Personal y proveedores', 'Operación cotidiana', 'Dependencia de una ubicación'].map((t) => (
                    <li key={t} className="text-foreground/80 text-sm flex items-start gap-2"><span className="text-muted-foreground mt-1">—</span>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-card border border-primary/40 rounded-2xl p-7">
                <Users className="h-6 w-6 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-1">Socio accionista HAK</h3>
                <p className="text-primary text-sm font-semibold mb-4">Desde {formatMXN(hakBrochure.minimumInvestment)}</p>
                <ul className="space-y-2">
                  {[`Portafolio objetivo de ${hakBrochure.portfolioTargetUnits} unidades`, 'Operación delegada', 'Información consolidada', 'Participación accionaria', 'Sin administrar una sucursal', 'Exposición al resultado del portafolio conforme a la estructura'].map((t) => (
                    <li key={t} className="text-foreground/85 text-sm flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />{t}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-foreground/80 text-base font-medium mt-8">
              No necesitas convertirte en restaurantero para participar en una estrategia de expansión restaurantera.
            </motion.p>
            <motion.div variants={fadeUp} className="text-center mt-6">
              <button onClick={() => scrollToId('simulador')} className="text-primary font-bold text-sm">Ver cómo funciona mi participación →</button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 6. VISUALIZACIÓN DEL RESULTADO ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Imagina tu papel dentro del modelo</motion.h2>
            <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-5">
              <div className="bg-secondary/30 border border-border/40 rounded-2xl p-7">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold mb-4">No estás haciendo esto</p>
                <ul className="space-y-2.5">
                  {['Cubriendo turnos', 'Revisando inventarios', 'Contratando personal', 'Resolviendo faltas', 'Negociando con proveedores', 'Supervisando una cocina', 'Atendiendo problemas diarios'].map((t) => (
                    <li key={t} className="text-foreground/70 text-sm flex items-center gap-2"><X className="h-3.5 w-3.5 flex-shrink-0" />{t}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-primary/8 border border-primary/30 rounded-2xl p-7">
                <p className="text-[11px] uppercase tracking-wider text-primary font-bold mb-4">Tu papel es este</p>
                <ul className="space-y-2.5">
                  {['Elegir tu participación', 'Revisar reportes', 'Dar seguimiento al portafolio', 'Conocer avances de aperturas', 'Participar en las distribuciones aprobadas', 'Evaluar futuras rondas'].map((t) => (
                    <li key={t} className="text-foreground/90 text-sm flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-primary flex-shrink-0" />{t}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-lg font-semibold mt-8 max-w-lg mx-auto">
              Tu relación con el restaurante ocurre desde el tablero del inversionista, no desde la cocina.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 7. CÓMO FUNCIONA ═══ */}
      <section id="como-funciona" className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} onViewportEnter={() => trackBrochureEvent('mechanism_viewed', {}, lead)}>
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs font-bold text-center mb-3">Así de simple</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Tres pasos. Una estructura.</motion.h2>
            <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-5 mb-10">
              {[
                { n: '1', t: 'Participas', d: `Desde ${formatMXN(hakBrochure.minimumInvestment)} adquieres ${hakBrochure.minimumShares} acciones Serie B del vehículo societario correspondiente.` },
                { n: '2', t: 'HAK desarrolla y opera', d: 'El equipo coordina ubicaciones, adecuaciones, contratación, proveedores, marketing, administración y operación.' },
                { n: '3', t: 'Participas en los resultados', d: 'Una vez cubiertos costos, obligaciones, capital de trabajo y reservas, el flujo distribuible se asigna conforme a los derechos y reglas corporativas.' },
              ].map((s) => (
                <div key={s.n} className="bg-card border border-border/50 rounded-2xl p-6">
                  <span className="text-primary font-bold text-2xl font-mono-nums">{s.n}</span>
                  <h3 className="font-bold text-lg mt-2 mb-2">{s.t}</h3>
                  <p className="text-foreground/75 text-sm leading-relaxed">{s.d}</p>
                </div>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} className="bg-secondary/30 border border-border/30 rounded-2xl p-6 text-center">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs md:text-sm text-foreground/75 font-medium">
                {['Inversionista', 'Acciones Serie B', 'Fondo HAK 1', `Portafolio objetivo de ${hakBrochure.portfolioTargetUnits} unidades`, 'Ventas y operación', 'Flujo distribuible', 'Distribuciones a socios'].map((step, i, arr) => (
                  <span key={step} className="flex items-center gap-2">
                    <span className="bg-card border border-border/40 rounded-full px-3 py-1">{step}</span>
                    {i < arr.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-primary" />}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 8. LA OPORTUNIDAD EN 30 SEGUNDOS ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">La oportunidad en 30 segundos</motion.h2>
            <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { v: formatMXNShort(hakBrochure.sharePrice), l: 'Valor actual por acción' },
                { v: String(hakBrochure.minimumShares), l: 'Acciones — participación mínima' },
                { v: formatMXNShort(hakBrochure.minimumInvestment), l: 'Monto inicial' },
                { v: String(hakBrochure.portfolioTargetUnits), l: 'Unidades — portafolio objetivo' },
                { v: String(hakBrochure.distributionTriggerUnits), l: 'Unidades operando para iniciar distribuciones' },
                { v: `${hakBrochure.preferredMonthlyRate * 100}%`, l: 'Mensual proyectado (anticipo)' },
                { v: `${hakBrochure.preferredAnnualRate * 100}%`, l: 'Anual — componente preferente' },
                { v: `Hasta ${hakBrochure.targetTotalRate * 100}%`, l: 'Anual — escenario objetivo total' },
              ].map((it) => (
                <div key={it.l} className="bg-card border border-border/40 rounded-xl p-4 text-center">
                  <p className="text-xl md:text-2xl font-bold text-primary font-mono-nums">{it.v}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{it.l}</p>
                </div>
              ))}
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-xs text-muted-foreground mt-6 max-w-md mx-auto">
              El {hakBrochure.preferredMonthlyRate * 100}% mensual forma parte del resultado anual. No se suma como un rendimiento adicional al {hakBrochure.targetTotalRate * 100}%.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 9. CÓMO SE GENERA EL VALOR ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-3">El rendimiento no aparece solo.</motion.h2>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 text-base mb-10">Se construye en la operación.</motion.p>
            <motion.div variants={fadeUp} className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: DollarSign, t: 'Ventas por unidad', d: 'Cada restaurante genera ingresos mediante consumo en sitio, take-out, delivery, bebidas y eventos.' },
                { icon: Shield, t: 'Estandarización', d: 'La marca proporciona procesos, producto, experiencia y estándares.' },
                { icon: Briefcase, t: 'Operación', d: 'HAK administra personal, costos, proveedores, inventarios, marketing y desempeño.' },
                { icon: Building2, t: 'Portafolio', d: 'La estrategia contempla cinco unidades en diferentes mercados.' },
              ].map((it) => (
                <div key={it.t} className="bg-card border border-border/40 rounded-xl p-5">
                  <it.icon className="h-5 w-5 text-primary mb-3" />
                  <p className="font-semibold text-sm mb-1.5">{it.t}</p>
                  <p className="text-foreground/70 text-xs leading-relaxed">{it.d}</p>
                </div>
              ))}
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 text-sm mt-8 max-w-lg mx-auto">
              El portafolio busca reducir la dependencia de una sola ubicación, aunque el desempeño conjunto continúa sujeto a variables operativas.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 10. DISTRIBUCIÓN DEL FLUJO ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} onViewportEnter={() => trackBrochureEvent('distribution_viewed', {}, lead)}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-2">Primero opera el negocio.</motion.h2>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 mb-10">Después se distribuye el resultado.</motion.p>
            <motion.div variants={fadeUp} className="space-y-2">
              {[
                'Ventas de las unidades', 'Costo de alimentos y bebidas', 'Nómina', 'Renta', 'Regalías y servicios',
                'Impuestos y obligaciones', 'Capital de trabajo y reservas', 'Distribución preferente Serie B',
                'Distribución restante conforme a la estructura',
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-3 bg-card border border-border/30 rounded-lg px-4 py-2.5" style={{ marginLeft: `${Math.min(i, 4) * 8}px` }}>
                  <span className="text-primary font-mono-nums text-xs font-bold w-5">{i + 1}</span>
                  <span className="text-foreground/85 text-sm">{step}</span>
                </div>
              ))}
            </motion.div>
            <motion.p variants={fadeUp} className="text-foreground/75 text-sm leading-relaxed mt-8">
              La estructura preferente significa que, después de cubrir las necesidades de operación, los accionistas Serie B tienen prioridad económica frente a la participación correspondiente de los socios operadores, conforme a los documentos societarios.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 11. CÓMO FUNCIONAN LOS PAGOS ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Dos momentos para participar en el resultado</motion.h2>
            <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-5 mb-8">
              <div className="bg-card border border-border/50 rounded-2xl p-6">
                <p className="text-[11px] uppercase tracking-wider text-primary font-bold mb-2">Anticipos mensuales proyectados</p>
                <p className="text-foreground/80 text-sm leading-relaxed">
                  Se proyecta una distribución mensual equivalente hasta al {hakBrochure.preferredMonthlyRate * 100}% del capital aportado, a partir de que existan {hakBrochure.distributionTriggerUnits} unidades operando, flujo disponible y condiciones corporativas para distribuir.
                </p>
              </div>
              <div className="bg-card border border-border/50 rounded-2xl p-6">
                <p className="text-[11px] uppercase tracking-wider text-primary font-bold mb-2">Ajuste anual</p>
                <p className="text-foreground/80 text-sm leading-relaxed">
                  Después del cierre fiscal se determina el resultado distribuible anual. Los anticipos entregados durante el año se descuentan del resultado aprobado. Cuando corresponda, se entrega la diferencia.
                </p>
              </div>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-primary/8 border border-primary/25 rounded-2xl p-6 md:p-8">
              <p className="text-xs uppercase tracking-wider text-primary font-bold mb-4">Ejemplo con {formatMXN(hakBrochure.minimumInvestment)}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(() => {
                  const ex = calculateSimulator(hakBrochure.minimumShares, 'objetivo');
                  return [
                    { l: 'Anticipo mensual proyectado', v: formatMXN(ex.monthlyPreferredProjection) },
                    { l: 'Preferente anual proyectado', v: formatMXN(ex.annualPreferredProjection) },
                    { l: 'Variable anual objetivo', v: `Hasta ${formatMXN(ex.annualVariableProjection)}` },
                    { l: 'Escenario total objetivo', v: `Hasta ${formatMXN(ex.annualTotalProjection)} anuales` },
                  ];
                })().map((it) => (
                  <div key={it.l} className="text-center">
                    <p className="font-bold text-foreground font-mono-nums text-sm md:text-base">{it.v}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{it.l}</p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground text-center mt-5">
                El componente variable depende del desempeño del portafolio. Los pagos mensuales pueden variar, suspenderse o no realizarse si no existe flujo distribuible.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 12. LÍNEA DE TIEMPO ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-2">Cinco ciudades.</motion.h2>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 mb-10">Una estrategia de expansión.</motion.p>
            <motion.div variants={fadeUp} className="space-y-3">
              {hakBrochure.cities.map((c) => (
                <div key={c.city} className="bg-card border border-border/40 rounded-xl overflow-hidden">
                  <button
                    onClick={() => { const next = expandedCity === c.city ? null : c.city; setExpandedCity(next); if (next) trackBrochureEvent('timeline_city_opened', { city: c.city }, lead); }}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="font-semibold text-sm">{c.city}</span>
                      <span className="text-[10px] uppercase tracking-wider bg-secondary/50 border border-border/30 rounded-full px-2 py-0.5 text-foreground/70">{cityStatusLabel[c.status]}</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono-nums">{c.targetDate}</span>
                  </button>
                  <AnimatePresence>
                    {expandedCity === c.city && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-5 pb-4 border-t border-border/30 pt-3">
                        <p className="text-foreground/75 text-sm">{c.description}</p>
                        <p className="text-[11px] text-muted-foreground mt-2">Última actualización: {c.updatedAt} · {c.note}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} className="mt-8 bg-primary/8 border border-primary/25 rounded-xl p-5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-primary font-bold">Inicio objetivo de distribuciones</p>
              <p className="text-xl font-bold mt-1">{hakBrochure.targetDistributionStart}</p>
              <p className="text-xs text-muted-foreground mt-2">Condicionado a {hakBrochure.distributionTriggerUnits} unidades operando, flujo disponible, gastos cubiertos, reservas y aprobaciones aplicables.</p>
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-[11px] text-muted-foreground mt-4">Las fechas representan objetivos operativos y pueden modificarse.</motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 13. SIMULADOR PRINCIPAL ═══ */}
      <section id="simulador" className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs font-bold text-center mb-3">Tu dinero trabajando</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">
              {lead.nombre ? `${lead.nombre}, calcula` : 'Calcula'} cómo podría verse tu participación
            </motion.h2>

            <motion.div variants={fadeUp} className="bg-card border border-border/50 rounded-2xl p-6 md:p-8">
              {/* Acciones */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-sm font-semibold">Número de acciones</Label>
                  <span className="text-xl font-bold text-primary font-mono-nums">{shares} <span className="text-xs font-normal text-muted-foreground">acciones</span></span>
                </div>
                <Slider value={[shares]} onValueChange={(v) => handleSharesInput(v[0])} min={hakBrochure.minimumShares} max={320} step={hakBrochure.shareIncrement} />
                <div className="flex flex-wrap gap-2 mt-3">
                  {[25, 40, 80, 160].map((n) => (
                    <button key={n} onClick={() => handleSharesInput(n)} className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${shares === n ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                      {n} acciones
                    </button>
                  ))}
                </div>
              </div>

              {/* Escenario */}
              <div className="mb-6">
                <Label className="text-sm font-semibold mb-2 block">Escenario</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['preferente', 'operativo', 'objetivo'] as Scenario[]).map((s) => (
                    <button key={s} onClick={() => selectScenario(s)} className={`text-xs font-bold py-2.5 rounded-lg border ${scenario === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                      {scenarioLabel[s]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modalidad */}
              <div className="mb-7">
                <Label className="text-sm font-semibold mb-2 block">Modalidad</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(['contado', 'financiamiento'] as const).map((m) => (
                    <button key={m} onClick={() => selectPaymentMode(m)} className={`text-xs font-bold py-2.5 rounded-lg border capitalize ${paymentMode === m ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Capital vs distribuciones — separados */}
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-secondary/40 border border-border/40 rounded-xl p-4">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Capital aportado</p>
                  <p className="text-2xl font-bold font-mono-nums">{formatMXN(sim.investment)}</p>
                </div>
                <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
                  <p className="text-[10px] uppercase tracking-wider text-primary font-bold mb-1">Total anual proyectado</p>
                  <p className="text-2xl font-bold font-mono-nums text-primary">{formatMXN(sim.annualTotalProjection)}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {[
                  { l: 'Anticipo mensual proyectado', v: sim.monthlyPreferredProjection },
                  { l: 'Preferente anual proyectado', v: sim.annualPreferredProjection },
                  { l: 'Ajuste anual proyectado (variable)', v: sim.annualAdjustmentProjection },
                  { l: 'Distribuciones proyectadas a 24 meses', v: sim.projected24MonthDistributions },
                  { l: 'Distribuciones proyectadas a 5 años', v: sim.projected5YearDistributions },
                ].map((r) => (
                  <div key={r.l} className="flex items-center justify-between text-sm border-b border-border/25 pb-2">
                    <span className="text-foreground/75">{r.l}</span>
                    <span className="font-semibold font-mono-nums">{formatMXN(r.v)}</span>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-muted-foreground text-center mb-5">
                Proyección ilustrativa de interés simple, antes de impuestos, sin reinversión y sujeta al desempeño real.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => { trackBrochureEvent('calculator_completed', { calculatorCompleted: true }, lead); openWa(`Hola, realicé una simulación de ${shares} acciones en Fondo HAK 1, equivalente a ${formatMXN(sim.investment)}. Seleccioné el escenario ${scenarioLabel[scenario]} y me gustaría revisarlo contigo.`, 'calculator_whatsapp_clicked'); }}
                  className="flex-1 bg-secondary/50 border border-border/50 text-foreground font-semibold text-sm py-3 rounded-full"
                >
                  Recibir este resumen por WhatsApp
                </button>
                <button
                  onClick={() => openCalendar('calculator_calendar_clicked')}
                  className="flex-1 bg-primary text-primary-foreground font-bold text-sm py-3 rounded-full"
                >
                  Revisar este escenario con mi asesor
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 14. FINANCIAMIENTO ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-3">Construye tu participación a {hakBrochure.financingMonths} meses</motion.h2>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 text-sm mb-8">
              Enganche {hakBrochure.financingDownPaymentRate * 100}% · saldo {(1 - hakBrochure.financingDownPaymentRate) * 100}% a {hakBrochure.financingMonths} meses · sin intereses, sujeto a aprobación.
            </motion.p>
            <motion.div variants={fadeUp} className="bg-card border border-border/50 rounded-2xl p-6 md:p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
                {[
                  { l: 'Acciones', v: String(shares) },
                  { l: 'Capital total', v: formatMXN(fin.investment) },
                  { l: `Enganche (${hakBrochure.financingDownPaymentRate * 100}%)`, v: formatMXN(fin.downPayment) },
                  { l: 'Saldo a financiar', v: formatMXN(fin.financedBalance) },
                ].map((it) => (
                  <div key={it.l} className="bg-secondary/40 border border-border/30 rounded-lg p-3 text-center">
                    <p className="font-bold font-mono-nums text-sm">{it.v}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{it.l}</p>
                  </div>
                ))}
              </div>
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 text-center mt-3">
                <p className="text-[10px] uppercase tracking-wider text-primary font-bold mb-1">Mensualidad ({hakBrochure.financingMonths} meses)</p>
                <p className="text-2xl font-bold font-mono-nums text-primary">{formatMXN(fin.monthlyPayment)}</p>
              </div>
              <p className="text-[11px] text-muted-foreground text-center mt-5">
                El financiamiento, la suscripción de acciones y sus condiciones están sujetos a aprobación y documentación aplicable.
              </p>
              <div className="text-center mt-5">
                <button onClick={() => openWa(`Hola, me interesa revisar el plan financiado de ${shares} acciones (${formatMXN(fin.investment)}) en Fondo HAK 1.`, 'whatsapp_clicked')} className="bg-primary text-primary-foreground font-bold text-sm px-6 py-3 rounded-full">
                  Revisar plan financiado con mi asesor
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ 15. NIVELES DE PARTICIPACIÓN ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Elige un punto de referencia</motion.h2>
            <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-5">
              {hakBrochure.levels.map((lvl) => {
                const lvlSim = calculateSimulator(lvl.shares, 'objetivo');
                return (
                  <div key={lvl.key} className={`relative bg-card border rounded-2xl p-6 ${lvl.featured ? 'border-primary/60' : 'border-border/50'}`}>
                    {lvl.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase">Más consultado</span>}
                    <p className="text-xs uppercase tracking-wider text-primary font-bold">{lvl.name}</p>
                    <p className="text-2xl font-bold font-mono-nums mt-2">{formatMXN(lvl.investment)}</p>
                    <p className="text-[11px] text-muted-foreground">{lvl.shares} acciones</p>
                    <div className="my-4 border-t border-border/30" />
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Anticipo mensual proyectado</span><span className="font-semibold font-mono-nums">{formatMXN(lvlSim.monthlyPreferredProjection)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Total anual objetivo</span><span className="font-semibold font-mono-nums text-primary">{formatMXN(lvlSim.annualTotalProjection)}</span></div>
                    </div>
                    <button onClick={() => { handleSharesInput(lvl.shares); trackBrochureEvent('investment_level_selected', { investmentAmount: lvl.investment }, lead); scrollToId('simulador'); }} className="mt-5 w-full text-xs font-bold uppercase tracking-wider py-2.5 rounded-lg bg-secondary/50 border border-border/40">
                      Simular {lvl.name.toLowerCase()}
                    </button>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 16. EXPERIENCIA DE SOCIO PATRIMONIAL ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="bg-card border border-border/50 rounded-2xl p-7 md:p-10">
            <motion.p variants={fadeUp} className="text-[11px] uppercase tracking-wider text-primary font-bold mb-2">Para inversiones desde {formatMXN(2000000)}</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-bold mb-5">Experiencia de socio patrimonial</motion.h2>
            <motion.ul variants={fadeUp} className="space-y-2.5 mb-6">
              {['Visita privada a una unidad', 'Recorrido de operación', 'Reunión con equipo directivo', 'Presentación de resultados', 'Reporte ejecutivo personalizado', 'Acceso anticipado a futuras rondas, sujeto a disponibilidad'].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm text-foreground/85"><CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />{t}</li>
              ))}
            </motion.ul>
            <motion.div variants={fadeUp}>
              <button onClick={() => openWa('Hola, quisiera conocer la experiencia de socio patrimonial de Fondo HAK 1.', 'whatsapp_clicked')} className="bg-primary text-primary-foreground font-bold text-sm px-6 py-3 rounded-full">
                Conocer la experiencia patrimonial
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ 17. SALA DE EVIDENCIA ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-2">No tienes que creer en una promesa.</motion.h2>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 mb-8">Puedes revisar la estructura.</motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-2 mb-6">
              {([
                ['doghaus', 'Dog Haus'], ['hak', 'HAK Capital'], ['portafolio', 'Portafolio'], ['numeros', 'Números'], ['estructura', 'Estructura'],
              ] as const).map(([key, label]) => (
                <button key={key} onClick={() => { setEvidenceTab(key); trackBrochureEvent('evidence_tab_opened', { tab: key }, lead); }} className={`text-xs font-bold px-4 py-2 rounded-full border ${evidenceTab === key ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/70'}`}>
                  {label}
                </button>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="bg-card border border-border/50 rounded-2xl p-6 md:p-8 min-h-[220px]">
              {evidenceTab === 'doghaus' && (
                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <img src={dogHausInterior} alt="Dog Haus — interior" className="rounded-xl w-full h-48 object-cover" loading="lazy" />
                  <ul className="space-y-2 text-sm text-foreground/80">
                    <li>Marca fast casual: burgers, brats, hot dogs gourmet y cerveza.</li>
                    <li>Concepto Biergarten con experiencia social.</li>
                    <li>Presencia de marca en Estados Unidos.</li>
                    <li>Operación estandarizada bajo el sistema de la marca.</li>
                  </ul>
                </div>
              )}
              {evidenceTab === 'hak' && (
                <ul className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/80">
                  {['Equipo con experiencia en desarrollo de franquicias', 'Coordinación de operación de las unidades del portafolio', 'Procesos y control financiero por unidad', 'Gobierno corporativo conforme a estatutos', 'Reportes periódicos a inversionistas', 'Alineación de intereses entre operador e inversionistas'].map((t) => (
                    <li key={t} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />{t}</li>
                  ))}
                </ul>
              )}
              {evidenceTab === 'portafolio' && (
                <div className="space-y-2">
                  {hakBrochure.cities.map((c) => (
                    <div key={c.city} className="flex items-center justify-between text-sm border-b border-border/25 pb-2">
                      <span className="font-medium">{c.city}</span>
                      <span className="text-muted-foreground text-xs">{cityStatusLabel[c.status]} · {c.targetDate}</span>
                    </div>
                  ))}
                </div>
              )}
              {evidenceTab === 'numeros' && (
                <p className="text-sm text-foreground/75 leading-relaxed">
                  La economía por unidad, márgenes, punto de equilibrio y supuestos utilizados en las proyecciones forman parte del expediente de inversión. Información en actualización — solicítala directamente a tu asesor para revisar el detalle completo por unidad.
                </p>
              )}
              {evidenceTab === 'estructura' && (
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs md:text-sm text-foreground/75 font-medium">
                  {['Inversionista', 'Acciones Serie B', 'Vehículo societario', 'Unidades del portafolio', 'Operación', 'Flujo distribuible', 'Distribución conforme a derechos'].map((step, i, arr) => (
                    <span key={step} className="flex items-center gap-2">
                      <span className="bg-secondary/40 border border-border/40 rounded-full px-3 py-1">{step}</span>
                      {i < arr.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-primary" />}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-2.5 mt-6">
              {['Expediente de inversión', 'Estatutos', 'Resumen financiero', 'Política de distribución'].map((doc) => (
                <button key={doc} onClick={() => requestDocument(doc)} className="text-xs font-semibold border border-border/50 rounded-full px-4 py-2 flex items-center gap-1.5 hover:border-primary/40">
                  <FileText className="h-3.5 w-3.5 text-primary" /> Solicitar {doc.toLowerCase()}
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 18. DOG HAUS (+ 18b Jake Paul) ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-6">Una marca diseñada para ser reconocible</motion.h2>
            <motion.p variants={fadeUp} className="text-foreground/80 text-base text-center max-w-2xl mx-auto mb-8">
              Dog Haus combina burgers, brats, hot dogs gourmet, cerveza y una experiencia social dentro del segmento fast casual.
            </motion.p>
            <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-12">
              {['Producto reconocible', 'Concepto Biergarten', 'Presencia de marca', 'Operación estandarizada', 'Marketing y colaboraciones'].map((t) => (
                <div key={t} className="bg-card border border-border/40 rounded-xl p-3 text-center text-xs font-medium text-foreground/80">{t}</div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="rounded-2xl border p-6 md:p-8" style={{ borderColor: `${DOGHAUS_RED}40`, background: `${DOGHAUS_RED}0d` }}>
              <p className="text-[11px] uppercase tracking-wider font-bold mb-4" style={{ color: DOGHAUS_RED }}>Una marca que genera conversación</p>
              <div className="grid md:grid-cols-2 gap-6 items-center">
                <img src={jakePaulChef} alt="Colaboración de marca Dog Haus" className="rounded-xl w-full h-48 object-cover opacity-90" loading="lazy" />
                <p className="text-foreground/80 text-sm leading-relaxed">
                  Dog Haus utiliza colaboraciones con atletas, celebridades y creadores para generar alcance, activaciones y conversación alrededor de la marca. La colaboración con Jake Paul forma parte de esa estrategia en Estados Unidos.
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground mt-5">
                La exposición de marca puede apoyar la comunicación, pero no determina ni garantiza el desempeño de una unidad.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Video Dog Haus */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-lg">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <video src="/videos/doghaus-intro.mp4" poster={doghausIntroPoster.url} controls playsInline preload="metadata" className="w-full rounded-2xl border border-border/40 shadow-lg" />
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 19. TRANSPARENCIA ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-8">Información para dar seguimiento a tu participación</motion.h2>
            <motion.div variants={fadeUp} className="grid sm:grid-cols-2 gap-3">
              {['Avance de aperturas', 'Ventas por unidad', 'Gastos', 'Flujo operativo', 'EBITDA cuando corresponda', 'Capital desplegado', 'Reservas', 'Distribuciones', 'Reportes trimestrales', 'Documentación corporativa aplicable'].map((t) => (
                <div key={t} className="flex items-center gap-2 bg-card border border-border/40 rounded-lg px-4 py-2.5">
                  <Eye className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  <span className="text-sm text-foreground/80">{t}</span>
                </div>
              ))}
            </motion.div>
            <motion.p variants={fadeUp} className="text-center text-foreground/70 text-sm mt-8">
              No se trata solamente de recibir una cifra. Se trata de entender cómo está operando el portafolio.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 20. PREGUNTAS FRECUENTES ═══ */}
      <section className="py-14 md:py-20 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Preguntas frecuentes</motion.h2>
            <motion.div variants={fadeUp} className="space-y-2.5">
              {FAQ_ITEMS.map((item, i) => (
                <details key={i} className="group bg-card border border-border/50 rounded-xl overflow-hidden" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) trackBrochureEvent('faq_opened', { question: item.q }, lead); }}>
                  <summary className="flex items-center justify-between cursor-pointer px-5 py-4 font-semibold text-sm list-none">
                    <span>{item.q}</span>
                    <span className="text-primary text-lg leading-none transition-transform group-open:rotate-45 flex-shrink-0 ml-3">+</span>
                  </summary>
                  <div className="px-5 pb-4 text-foreground/80 text-sm leading-relaxed border-t border-border/30 pt-3">{item.a}</div>
                </details>
              ))}
            </motion.div>

            {/* Acordeón "Antes de participar" */}
            <motion.div variants={fadeUp} className="mt-6">
              <details className="bg-secondary/30 border border-border/40 rounded-xl overflow-hidden">
                <summary className="cursor-pointer px-5 py-4 font-semibold text-sm list-none flex items-center justify-between">
                  <span>Antes de participar</span>
                  <span className="text-primary text-lg leading-none">+</span>
                </summary>
                <div className="px-5 pb-4 text-foreground/70 text-xs leading-relaxed border-t border-border/30 pt-3 space-y-1">
                  {['Rendimientos variables.', 'Fechas objetivo.', 'Falta de liquidez diaria.', 'Posibles retrasos.', 'Dependencia operativa.', 'Riesgo empresarial.', 'Revisión documental.'].map((t) => (
                    <p key={t}>• {t}</p>
                  ))}
                </div>
              </details>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ 21. ANTES DE LA SESIÓN ═══ */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold text-center mb-10">Llega a tu sesión con tres respuestas</motion.h2>

            <motion.div variants={fadeUp} className="mb-6">
              <p className="text-sm font-semibold mb-3">¿Cuánto capital estás considerando?</p>
              <div className="flex flex-wrap gap-2">
                {['$312,500', '$500,000', '$1,000,000', '$2,000,000 o más', 'Financiamiento'].map((o) => (
                  <button key={o} onClick={() => { setPrecallCapital(o); trackBrochureEvent('precall_capital_selected', { investmentGoal: o }, lead); }} className={`text-xs font-semibold px-3.5 py-2 rounded-full border ${precallCapital === o ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                    {o}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="mb-6">
              <p className="text-sm font-semibold mb-3">¿Qué buscas principalmente?</p>
              <div className="flex flex-wrap gap-2">
                {['Flujo', 'Diversificación', 'Participar en franquicias', 'Construcción patrimonial', 'Comprar una unidad completa'].map((o) => (
                  <button key={o} onClick={() => { setPrecallGoal(o); trackBrochureEvent('precall_goal_selected', { investmentGoal: o }, lead); }} className={`text-xs font-semibold px-3.5 py-2 rounded-full border ${precallGoal === o ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                    {o}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="mb-8">
              <p className="text-sm font-semibold mb-3">¿Cuál es tu horizonte?</p>
              <div className="flex flex-wrap gap-2">
                {['24 a 36 meses', '3 a 5 años', 'Más de 5 años', 'Por definir'].map((o) => (
                  <button key={o} onClick={() => { setPrecallHorizon(o); trackBrochureEvent('precall_horizon_selected', { horizon: o }, lead); }} className={`text-xs font-semibold px-3.5 py-2 rounded-full border ${precallHorizon === o ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 text-foreground/75'}`}>
                    {o}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.p variants={fadeUp} className="text-center text-xs text-muted-foreground mb-6">
              Compartiremos estas respuestas con tu asesor para aprovechar mejor la sesión.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => openCalendar('calendar_clicked')} className="bg-primary text-primary-foreground font-bold text-sm px-6 py-3 rounded-full">Agendar mi sesión privada</button>
              <button onClick={() => openWa('Hola, ya revisé el brochure de Fondo HAK 1 y quiero continuar por WhatsApp.', 'whatsapp_clicked')} className="border border-foreground/25 font-semibold text-sm px-6 py-3 rounded-full">Continuar por WhatsApp</button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 22. CTA FINAL ═══ */}
      <section className="py-16 md:py-24 bg-card/20">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} onViewportEnter={() => trackBrochureEvent('brochure_completed', {}, lead)}>
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs font-bold mb-3">Fondo HAK 1 · Ronda activa</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-4xl font-bold mb-5">Ya conoces la idea. Ahora revisa si encaja con tu capital.</motion.h2>
            <motion.p variants={fadeUp} className="text-foreground/75 text-sm md:text-base mb-8 max-w-lg mx-auto">
              Tu siguiente paso no es invertir desde esta página. Es revisar tu escenario, resolver tus preguntas y confirmar si el modelo corresponde a tu objetivo, horizonte y capacidad de inversión.
            </motion.p>
            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8 max-w-lg mx-auto text-[11px] text-foreground/70">
              {[`Desde ${formatMXNShort(hakBrochure.minimumInvestment)}`, `${hakBrochure.minimumShares} acciones Serie B`, `${hakBrochure.portfolioTargetUnits} unidades objetivo`, `Hasta ${hakBrochure.targetTotalRate * 100}% anual`].map((t) => (
                <span key={t} className="bg-card border border-border/40 rounded-full px-2.5 py-1.5">{t}</span>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => openCalendar('calendar_clicked')} className="bg-primary text-primary-foreground font-bold text-sm px-7 py-3.5 rounded-full">Agendar mi sesión privada</button>
              <button onClick={() => openWa('Hola, ya revisé el brochure de Fondo HAK 1 y quiero hablar con mi asesor.', 'whatsapp_clicked')} className="border border-foreground/25 font-semibold text-sm px-7 py-3.5 rounded-full">Hablar con mi asesor</button>
              <button onClick={() => requestDocument('Expediente de inversión')} className="text-primary font-semibold text-sm px-4 py-3.5">Solicitar expediente</button>
            </motion.div>
            <motion.p variants={fadeUp} className="text-foreground/60 text-sm italic mt-8">
              "Una buena decisión comienza entendiendo la estructura completa."
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/30">
        <div className="container mx-auto px-4 text-center">
          <p className="text-base font-bold mb-1">HAK Capital &amp; Brand Management</p>
          <p className="text-foreground/60 text-xs mb-1">Fondo HAK 1 · Dog Haus México</p>
          <div className="flex flex-wrap justify-center gap-3 text-[11px] text-muted-foreground mt-3">
            <span>Aviso de privacidad</span><span>·</span><span>Términos</span><span>·</span>
            <button onClick={() => openWa('Hola, tengo una duda sobre Fondo HAK 1.', 'whatsapp_clicked')} className="underline">Contacto por WhatsApp</button>
            <span>·</span><span>Actualizado: julio 2026</span>
          </div>
          <p className="text-foreground/40 text-[11px] mt-6 max-w-xl mx-auto leading-relaxed">
            Este brochure tiene fines comerciales e informativos y está dirigido a personas que previamente solicitaron información. Las cifras representan escenarios y proyecciones sujetos al desempeño real de las unidades, costos, calendario de aperturas, flujo disponible, reservas y condiciones corporativas. No constituye una garantía de rendimiento, recuperación del capital ni liquidez inmediata. Antes de participar, revisa el expediente y consulta a tus propios asesores.
          </p>
        </div>
      </footer>

      {/* ═══ 23. BOTÓN FLOTANTE / BARRA MÓVIL ═══ */}
      <button onClick={() => openWa('Hola, tengo una duda sobre Fondo HAK 1.', 'whatsapp_clicked')} className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-card border border-primary/40 text-foreground text-xs font-semibold px-4 py-3 rounded-full shadow-xl hover:border-primary/70 transition-colors">
        <MessageCircle className="h-4 w-4 text-primary" /> ¿Tienes una duda? Habla con tu asesor.
      </button>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t border-border/40 flex">
        <button onClick={() => openWa('Hola, ya revisé el brochure de Fondo HAK 1 y quiero continuar por WhatsApp.', 'whatsapp_clicked')} className="flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-bold text-foreground border-r border-border/30">
          <MessageCircle className="h-4 w-4 text-primary" /> WhatsApp
        </button>
        <button onClick={() => openCalendar('calendar_clicked')} className="flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-bold bg-primary text-primary-foreground">
          <CalendarClock className="h-4 w-4" /> Agendar
        </button>
      </div>
    </div>
  );
};

export default Landing3_1;
