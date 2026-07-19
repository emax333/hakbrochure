import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useInView } from 'framer-motion';
import { ArrowRight, CheckCircle2, MapPin, TrendingUp, Users, Building2, Star, Award, Shield, Clock, Zap, DollarSign, Briefcase, Eye, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import MetaPixel from '@/components/MetaPixel';
import dogHausInterior from '@/assets/doghaus-interior.jpg';
import jakePaulChef from '@/assets/jake-paul-chef.png';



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

/* ─── Animated horizontal progress bar ─── */
const AnimatedProgressBar = ({ bar, highlight, amount, year, delay }: { bar: number; highlight?: boolean; amount: string; year: string; delay: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  return (
    <div ref={ref}>
      <div className="flex items-center justify-between mb-1 sm:hidden">
        <span className={`text-xs font-semibold ${highlight ? 'text-accent' : 'text-foreground/60'}`}>{year}</span>
        <span className={`text-xs font-bold font-mono-nums ${highlight ? 'text-accent' : 'text-foreground/70'}`}>{amount}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className={`text-sm font-semibold w-28 md:w-32 text-right flex-shrink-0 hidden sm:block ${highlight ? 'text-accent' : 'text-foreground/60'}`}>{year}</span>
        <div className="flex-1 bg-secondary/30 rounded-full h-8 overflow-hidden">
          <div className={`h-full rounded-full flex items-center justify-end pr-3 transition-all duration-1000 ease-out ${highlight ? 'bg-accent' : 'bg-primary/60'}`} style={{ width: inView ? `${bar}%` : '0%', transitionDelay: `${delay}ms` }}>
            <span className={`text-xs font-bold font-mono-nums hidden sm:inline ${highlight ? 'text-accent-foreground' : 'text-primary-foreground'}`}>{amount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── HAK Fund Calculator ─── */
const HakCalculator = () => {
  const [investment, setInvestment] = useState(350000);
  const shares = Math.floor(investment / 10000);
  const annualReturn = investment * 0.22;
  const monthlyPreferred = investment * 0.01;
  const annualPreferred = investment * 0.12;
  const variableReturn = investment * 0.10;

  // 5-year projection
  const year1 = investment * 1.22;
  const year3 = investment * Math.pow(1.22, 3);
  const year5 = investment * Math.pow(1.22, 5);

  const fmt = (n: number) => '$' + Math.round(n).toLocaleString('es-MX');

  return (
    <div className="bg-card border border-accent/20 rounded-2xl p-6 md:p-10">
      <div className="text-center mb-8">
        <p className="text-accent tracking-[0.2em] uppercase text-xs font-bold mb-2">Simulador de Rendimientos desde $200,000</p>
        <h3 className="text-2xl md:text-3xl font-bold">CALCULADORA <span className="text-gradient-gold">FONDO HAK 1</span></h3>
      </div>

      {/* Slider */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-foreground/70 text-sm font-semibold">Tu inversión</span>
          <span className="text-2xl md:text-3xl font-bold text-foreground font-mono-nums">{fmt(investment)} <span className="text-muted-foreground text-sm font-normal">MXN</span></span>
        </div>
        <Slider
          min={200000}
          max={5000000}
          step={50000}
          value={[investment]}
          onValueChange={(v) => setInvestment(v[0])}
          className="my-4"
        />
        <div className="flex justify-between text-xs text-muted-foreground font-mono-nums">
          <span>$200,000</span>
          <span>$5,000,000</span>
        </div>
        <p className="text-center text-muted-foreground text-xs mt-2">{shares} acciones Serie B</p>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-accent/10 border border-accent/20 rounded-xl p-5 text-center">
          <p className="text-accent text-[10px] uppercase tracking-wider font-bold mb-1">Rendimiento anual (22%)</p>
          <p className="text-2xl md:text-3xl font-bold text-gradient-gold font-mono-nums">{fmt(annualReturn)}</p>
          <p className="text-muted-foreground text-xs mt-1">MXN estimado al año</p>
        </div>
        <div className="bg-primary/5 border border-primary/10 rounded-xl p-5 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">1% mensual preferente</p>
          <p className="text-xl md:text-2xl font-bold text-foreground font-mono-nums">{fmt(monthlyPreferred)}</p>
          <p className="text-muted-foreground text-xs mt-1">{fmt(annualPreferred)} al año</p>
        </div>
        <div className="bg-accent/5 border border-accent/10 rounded-xl p-5 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Renta variable 10%</p>
          <p className="text-xl md:text-2xl font-bold text-foreground font-mono-nums">{fmt(variableReturn)}</p>
          <p className="text-muted-foreground text-xs mt-1">Estimado al cierre fiscal</p>
        </div>
      </div>

      {/* 5-year projection */}
      <div className="border-t border-border/30 pt-6">
        <p className="text-center text-foreground/60 text-xs uppercase tracking-[0.15em] font-semibold mb-4">Proyección a 5 años (reinvirtiendo)</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Año 1', value: year1 },
            { label: 'Año 3', value: year3 },
            { label: 'Año 5', value: year5, highlight: true },
          ].map((item) => (
            <div key={item.label} className={`rounded-xl p-4 text-center border ${item.highlight ? 'bg-accent/10 border-accent/30 glow-gold' : 'bg-secondary/30 border-border/30'}`}>
              <p className={`text-xs font-bold uppercase ${item.highlight ? 'text-accent' : 'text-foreground/60'}`}>{item.label}</p>
              <p className={`text-base md:text-lg font-bold font-mono-nums mt-1 ${item.highlight ? 'text-accent' : 'text-foreground'}`}>{fmt(item.value)}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-foreground/40 text-[10px] mt-4">
          * Proyección estimada con reinversión de utilidades. El rendimiento real depende del desempeño de las unidades.
        </p>
      </div>

    </div>
  );
};

const Landing4 = () => {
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

  const scrollToCalculator = () => {
    document.getElementById('calculadora')?.scrollIntoView({ behavior: 'smooth' });
  };

  /* FAQ data */
  const faqItems = [
    { q: '¿Qué tipo de inversión es?', a: 'Adquieres acciones Serie B de HAK Capital, S.A.P.I. de C.V. Tu aportación se formaliza mediante asamblea de accionistas con acta que acredita tu calidad como socio accionista del portafolio Dog Haus México. Todo bajo la Ley General de Sociedades Mercantiles.', defaultOpen: true },
    { q: '¿Qué son las acciones Serie B?', a: 'Acciones con derechos económicos (participación en utilidades) pero sin voto ni intervención operativa. Tú cobras. HAK Capital opera.' },
    { q: '¿Qué obtengo a cambio?', a: '— Participación proporcional en las utilidades netas del portafolio.\n— 1% mensual (12% anual) como rendimiento preferente — se paga cada mes.\n— 10% variable adicional según desempeño anual de las unidades.\n— Reportes trimestrales de ventas por sucursal.\n— Posibilidad de venta o herencia de acciones tras 24 meses.', defaultOpen: true },
    { q: '¿Cuáles son los riesgos?', a: 'Toda inversión conlleva riesgos. Los principales en este caso son:\n\n— Riesgo operativo: el desempeño de las unidades puede variar respecto a las proyecciones. El rendimiento variable (10%) depende de las ventas reales de cada sucursal.\n\n¿Cómo se mitigan?\n\n✓ HAK Capital aporta 35+ años de experiencia operativa en A&B para minimizar el riesgo de ejecución.\n✓ El modelo está probado: Dog Haus opera 50+ sucursales en EE.UU. con resultados documentados.\n✓ Estructura SAPI de CV con libros corporativos y actas de asamblea — tu participación está legalmente blindada.\n\nEste es un instrumento de capital privado. No es un depósito bancario ni un instrumento garantizado por el gobierno. Invierten personas con horizonte de al menos 2 años.', defaultOpen: true },
    { q: '¿Qué rendimientos puedo esperar?', a: 'Hasta 22% anual estimado: 12% preferente + 10% variable. Los CETES pagan 7.5%. La diferencia sobre $1,000,000 MXN es más de $145,000 adicionales al año.', defaultOpen: true },
    { q: '¿Cuándo recibo pagos?', a: 'Desde el primer mes de operación de la primera unidad. El 12% preferente se paga mensualmente (1% mensual). Las utilidades variables (10%) se distribuyen anualmente al cierre fiscal. Todo en pesos mexicanos.' },
    { q: '¿Qué pasa si las utilidades son menores?', a: 'El 12% preferente es el piso — se paga antes que cualquier otra distribución. Si las utilidades variables son menores, el diferencial se ajusta en el siguiente corte fiscal.' },
    { q: '¿Puedo vender o heredar mis acciones?', a: 'El plazo mínimo de permanencia es de 24 meses, necesario para la salud del modelo financiero. Después de ese periodo, puedes vender el 100% de tus acciones mediante recompra por HAK Capital o transferencia a un tercero. También puedes heredarlas a tus beneficiarios.' },
    { q: '¿Cómo se protege mi inversión?', a: '— Estructura SAPI de CV bajo la LGSM.\n— Participación registrada en libros corporativos.\n— HAK Capital controla 100% de la operación.\n— Acceso a estados financieros y reportes por sucursal.\n— Sin letra chica.' },
    { q: '¿Qué impuestos aplican?', a: 'Persona física: 10% ISR sobre dividendos, retenido en la fuente. Persona moral: se declara como ingreso ordinario. Extranjeros: 10% ISR salvo tratado fiscal vigente.' },
    { q: '¿Cuántas acciones puedo comprar?', a: 'Desde 20 acciones ($200,000 MXN). Incrementos en múltiplos de 5. Puedes invertir desde cualquier país. Proceso 100% remoto.' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <MetaPixel />

      {/* Scroll Progress Bar */}
      <motion.div className="scroll-progress" style={{ scaleX }} />

      {/* Sticky Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-background/80 backdrop-blur-xl border-b border-border/40' : ''}`}>
        <div className="container mx-auto px-4 py-2.5 flex items-center justify-between">
          <span className="text-sm md:text-lg font-bold tracking-wider" style={{ fontFamily: 'Bebas Neue' }}>
            HAK CAPITAL <span className="text-muted-foreground">×</span> DOG HAUS
          </span>
          <span className="text-xs text-muted-foreground hidden md:block">Brochure Interactivo</span>
        </div>
      </nav>



      {/* Top Bar — Urgency */}
      <div className="mt-10 md:mt-11 bg-accent text-accent-foreground text-center py-2 px-4 text-xs md:text-sm font-semibold">
        <span className="flex items-center justify-center gap-2">
          <Zap className="h-3.5 w-3.5" /> Capital limitado — Solo 5 unidades en primera ronda <Zap className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* ═══ 1. HERO ═══ */}
      <section ref={heroRef} className="relative min-h-[85vh] flex items-center pt-16 overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y: heroY }}>
          <img src={dogHausInterior} alt="Restaurante Dog Haus" className="w-full h-[120%] object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-background/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/50" />
        </motion.div>

        <div className="relative container mx-auto px-4 py-14">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-2xl">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/25 text-accent text-xs font-bold px-4 py-2 rounded-full mb-6 uppercase tracking-[0.2em]">
              <BarChart3 className="h-3.5 w-3.5" /> Fondo HAK 1 — Brochure Interactivo
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[0.95] mb-5">
              SÉ INVERSIONISTA DE UNA <span className="text-gradient-gold">FRANQUICIA AMERICANA</span><br />
              <span className="text-gradient-primary">SIN ENCARGARTE DE LA OPERACIÓN</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-foreground/70 text-lg md:text-2xl mb-7 max-w-xl leading-relaxed">
              Pagaré bancario: 3.4% anual. <strong className="text-foreground">Fondo HAK 1: hasta 22% anual estimado.</strong> Participa como socio accionista en unidades <strong className="text-foreground">Dog Haus</strong> operadas por expertos.
            </motion.p>

            <motion.div variants={fadeUp} className="space-y-2.5 mb-9">
              {[
                'Activos reales — restaurantes físicos en operación',
                'Estructura preferente — inversionistas cobran antes que operadores',
                '+50 sucursales probadas en EE.UU. · $1.8M USD venta promedio',
                'Inversión desde $200,000 MXN — sin operar el negocio',
              ].map((text) => (
                <div key={text} className="flex items-center gap-3">
                  <CheckCircle2 className="h-4.5 w-4.5 text-primary flex-shrink-0" />
                  <span className="text-foreground/90 text-base">{text}</span>
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
              <Button onClick={scrollToCalculator} size="lg" className="shimmer-btn bg-gradient-cta hover:opacity-90 text-primary-foreground text-lg px-10 py-6 rounded-full glow-primary transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_-5px_hsl(158_70%_37%/0.4)]">
                Simula tu inversión <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>

            <motion.p variants={fadeUp} className="mt-4 text-xs md:text-sm font-medium text-primary">
              ⚡ Capital limitado — Solo 5 unidades en primera ronda · Apertura Mérida: Junio 2026
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ═══ 2. CÓMO FUNCIONA ═══ */}
      <section className="py-14 bg-card/20">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Así de Simple</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-bold">CÓMO <span className="text-gradient-primary">FUNCIONA</span></motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { step: '1', icon: DollarSign, title: 'INVIERTES', desc: 'Desde $200,000 MXN adquieres acciones Serie B del Fondo HAK 1. Sin complicaciones, 100% remoto.' },
              { step: '2', icon: Briefcase, title: 'HAK OPERA', desc: 'Construcción, personal, proveedores, marketing — todo lo maneja el equipo con 35+ años de experiencia.' },
              { step: '3', icon: TrendingUp, title: 'RECIBES FLUJO', desc: '1% mensual (12% anual) desde el primer mes de operación de cada unidad.' },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="bg-card border border-border/60 rounded-2xl p-8 text-center relative transition-all duration-300 hover:-translate-y-1 hover:border-primary/20">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-sm">{item.step}</div>
                <div className="h-14 w-14 rounded-xl bg-primary/8 flex items-center justify-center mx-auto mb-4 mt-2">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                <p className="text-foreground/70 text-base leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />


      <div className="section-divider" />

      {/* ═══ 4. RENDIMIENTO COMPARATIVA ═══ */}
      <section className="py-14 bg-card/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Fondo HAK 1</motion.p>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-4xl md:text-5xl font-bold">RENDIMIENTO <span className="text-gradient-gold">PROYECTADO</span></motion.h2>
            <motion.p variants={fadeUp} className="text-foreground/70 text-base md:text-lg mt-4 max-w-2xl mx-auto">
              Hasta <strong className="text-accent">22% anual estimado</strong> — 12% preferente (1% mensual) + 10% variable al cierre fiscal.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <p className="text-center text-foreground/60 text-xs uppercase tracking-[0.15em] font-semibold mb-6">Para inversionistas que buscan superar rendimientos tradicionales</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
              {[
                { name: 'Pagaré Bancario', rate: '3.4%', bar: 15 },
                { name: 'Fondos Deuda', rate: '6%', bar: 27 },
                { name: 'CETES', rate: '7.5%', bar: 34 },
                { name: 'Fondo HAK 1', rate: 'hasta 22%', bar: 100, highlight: true },
              ].map((item, idx) => (
                <div key={item.name} className={`bg-card border rounded-xl p-4 text-center transition-all duration-300 hover:-translate-y-1 ${item.highlight ? 'border-accent/30 glow-gold' : 'border-border/60 hover:border-primary/20'}`}>
                  <p className="text-foreground text-xs font-semibold mb-2">{item.name}</p>
                  <div className="h-20 flex items-end justify-center mb-2">
                    <AnimatedBar height={`${item.bar}%`} color={item.highlight ? 'bg-accent' : 'bg-destructive/60'} delay={idx * 200} />
                  </div>
                  <p className={`text-lg font-bold font-mono-nums ${item.highlight ? 'text-accent' : 'text-destructive'}`}>{item.rate}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 5. POR QUÉ ES SEGURO ═══ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-12">
            <motion.p variants={fadeUp} className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Tu Inversión Protegida</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-bold">POR QUÉ <span className="text-gradient-primary">ES SEGURO</span></motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 gap-4">
            {[
              { icon: Shield, title: 'Estructura preferente', desc: 'Los inversionistas cobran antes que los operadores. Tu rendimiento tiene prioridad.' },
              { icon: Building2, title: 'Activos físicos', desc: 'Restaurantes reales con ventas diarias, no instrumentos abstractos ni promesas.' },
              { icon: Briefcase, title: 'Operación profesional', desc: 'HAK Capital controla 100% de la operación. 35+ años de experiencia. $250M gestionados.' },
              { icon: Eye, title: 'Transparencia total', desc: 'Reportes trimestrales de ventas por sucursal. Acceso a estados financieros. Sin letra chica.' },
            ].map((item) => (
              <motion.div key={item.title} variants={fadeUp} className="flex items-start gap-4 bg-card border border-border/60 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20">
                <div className="h-10 w-10 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-foreground font-semibold mb-1">{item.title}</p>
                  <p className="text-foreground/70 text-base leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 6. CUÁNDO RECIBES DINERO ═══ */}
      <section className="py-12 bg-card/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="bg-card border border-accent/20 rounded-2xl p-8 md:p-10 text-center">
            <Clock className="h-8 w-8 text-accent mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">¿CUÁNDO <span className="text-gradient-gold">RECIBES DINERO?</span></h2>
            <p className="text-foreground/70 text-lg leading-relaxed max-w-xl mx-auto mb-8">
              Tu flujo comienza <strong className="text-foreground">desde el primer mes de operación</strong> de la primera unidad. Recibes <strong className="text-foreground">1% mensual</strong> (12% anual preferente). No esperas a que abran todas — cada tienda que abre genera rendimientos para ti.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Primera apertura', value: 'Jun 2026', sub: 'Dog Haus Mérida — primera unidad', icon: '🏪' },
                { label: 'Tu primer flujo estimado', value: 'Jul 2026', sub: '1% mensual desde la apertura', icon: '💰' },
                { label: 'Pago preferente', value: 'Mensual', sub: '1% mensual = 12% anual preferente', icon: '📊' },
                { label: 'Utilidades variables', value: 'Cierre fiscal anual', sub: '10% adicional según desempeño', icon: '📈' },
              ].map((item) => (
                <div key={item.label} className="bg-secondary/40 border border-border/30 rounded-xl p-4 text-center">
                  <p className="text-2xl mb-1">{item.icon}</p>
                  <p className="text-accent text-[10px] font-bold uppercase tracking-wider">{item.label}</p>
                  <p className="text-foreground font-semibold text-sm mt-1">{item.value}</p>
                  <p className="text-foreground/60 text-[10px] mt-1 leading-tight">{item.sub}</p>
                </div>
              ))}
            </div>
            <p className="text-foreground/50 text-xs mt-5">
              * El flujo de cada inversionista comienza con la apertura de la primera unidad. No es necesario esperar a que abran las 5.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 7. PROYECCIÓN DE CRECIMIENTO ═══ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-10">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">Tu Dinero Trabajando</p>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">PROYECCIÓN <span className="text-gradient-gold">DE CRECIMIENTO</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="bg-card border border-accent/20 rounded-2xl p-8 md:p-10">
              <p className="text-center text-foreground/70 text-sm mb-6">Ejemplo con inversión de <strong className="text-foreground">$1,000,000 MXN</strong> al hasta 22% anual estimado</p>
              <div className="space-y-4">
                {[
                  { year: 'Inversión inicial', amount: '$1,000,000', bar: 45 },
                  { year: 'Año 1', amount: '$1,220,000', bar: 55 },
                  { year: 'Año 2', amount: '$1,488,400', bar: 67 },
                  { year: 'Año 3', amount: '$1,815,848', bar: 82 },
                  { year: 'Año 5', amount: '$2,702,757', bar: 100, highlight: true },
                ].map((item, idx) => (
                  <AnimatedProgressBar key={item.year} bar={item.bar} highlight={item.highlight} amount={item.amount} year={item.year} delay={idx * 150} />
                ))}
              </div>
              <p className="text-center text-foreground/50 text-xs mt-6">
                * Proyección basada en rendimiento estimado. El rendimiento real depende del desempeño de las unidades.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 8. DOS FORMAS DE INVERTIR ═══ */}
      <section className="py-14 bg-card/20">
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
                  {['Hasta 22% rendimiento anual estimado', 'Sin operar el negocio', 'Flujo mensual desde la primera apertura', 'Acciones Serie B del Fondo HAK 1', '20 acciones mínimo'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="text-foreground/90 text-base">{t}</span>
                    </li>
                  ))}
                </ul>


              </div>

              <div className="bg-card border border-accent/20 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
                  <Building2 className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-2">DESDE 13.5 M A 15M</h3>
                <p className="text-accent text-sm font-bold mb-4">$13 – $15 Millones MXN</p>
                <ul className="space-y-2.5 mb-6">
                  {['Propiedad total de la unidad', 'Operación propia o con socio operador', 'Marca y sistema Dog Haus completo', 'Soporte de HAK Capital', 'Ubicación exclusiva'].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-accent flex-shrink-0" />
                      <span className="text-foreground/90 text-base">{t}</span>
                    </li>
                  ))}
                </ul>


              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 9. TICKETS DE INVERSIÓN ═══ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 mx-auto">
            {[
              { amount: '$200,000', label: 'MXN', annual: '$44,000', monthly: '$2,000', variable: '$20,000' },
              { amount: '$500,000', label: 'MXN', annual: '$110,000', monthly: '$5,000', variable: '$50,000', popular: true },
              { amount: '$1,000,000', label: 'MXN', annual: '$220,000', monthly: '$10,000', variable: '$100,000' },
            ].map((plan) => (
              <motion.div key={plan.amount} variants={fadeUp} className="perspective-card">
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



                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ CALCULADORA (después de tickets) ═══ */}
      <section id="calculadora" className="py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <HakCalculator />
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 10. QUÉ ES DOG HAUS + VIDEO ═══ */}
      <section className="py-12 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-10">
              <p className="text-primary tracking-[0.2em] uppercase text-xs font-semibold mb-3">La Marca</p>
              <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">¿QUÉ ES <span className="text-gradient-primary">DOG HAUS?</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="rounded-2xl border border-border/40 overflow-hidden shadow-2xl mb-10">
              <video
                src="/videos/doghaus-intro.mp4"
                autoPlay
                playsInline
                controls
                ref={(el) => { if (el) el.volume = 0.2; }}
                className="w-full h-auto rounded-2xl"
              />
            </motion.div>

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
                  <p className="text-foreground/60 text-xs">{item.sub}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="text-center max-w-3xl mx-auto space-y-5">
              <p className="text-foreground/70 text-lg md:text-xl leading-relaxed">
                Cadena de restaurantes <strong className="text-foreground">fast casual</strong> fundada en 2010 en Pasadena, California, franquiciando desde 2013. Famosa por su concepto <strong className="text-foreground">"Burgers, Brats & Brews"</strong> — hot dogs gourmet, salchichas, hamburguesas y cerveza artesanal.
              </p>
              <p className="text-foreground/70 text-base md:text-lg leading-relaxed">
                Sports bar galardonado con hot dogs, hamburguesas, pollo frito y opciones plant-based, con un programa de bar creativo que le ha ganado una base de fanáticos leales en todo USA. <strong className="text-foreground">Promedio de ventas: $1.8 millones de dólares por unidad.</strong>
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
              <p className="text-foreground/60 text-xs pt-2">Desde 2010 · Pasadena, California · +50 sucursales en USA</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 11. EXPANSIÓN MÉXICO ═══ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-8">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">5 Unidades · Primera Fase</p>
              <h2 className="text-3xl md:text-5xl font-bold">PLAN DE <span className="text-gradient-gold">EXPANSIÓN</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="flex justify-center mb-10">
              <img src="/mapa-expansion.png" alt="Mapa de expansión Dog Haus en México" className="max-w-2xl w-full rounded-2xl shadow-lg" />
            </motion.div>

            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {[
                { city: 'Mérida', date: 'Jun–Jul 2026', first: true },
                { city: 'CDMX', date: 'Sep–Oct 2026' },
                { city: 'Tijuana', date: 'Dic 2026' },
                { city: 'Riviera Maya', date: 'Mar 2027' },
                { city: 'Monterrey', date: 'Jun 2027' },
              ].map((item) => (
                <div key={item.city} className={`bg-card border rounded-xl p-4 text-center transition-all duration-300 hover:-translate-y-1 ${item.first ? 'border-accent/40 glow-gold' : 'border-border/60 hover:border-primary/20'}`}>
                  <MapPin className={`h-5 w-5 mx-auto mb-2 ${item.first ? 'text-accent' : 'text-primary'}`} />
                  <p className="text-foreground font-bold text-sm">{item.city}</p>
                  <p className={`text-xs mt-1 font-semibold ${item.first ? 'text-accent' : 'text-foreground/60'}`}>{item.date}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 12. JAKE PAUL ═══ */}
      <section className="py-14 bg-card/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="text-accent tracking-[0.2em] uppercase text-xs mb-3 font-bold">Palanca de Crecimiento</p>
              <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">JAKE PAUL<br />× <span className="text-gradient-primary">DOG HAUS</span></h2>
              <p className="text-foreground/70 text-base md:text-lg mt-4 max-w-2xl mx-auto">
                Respaldo de una de las figuras con mayor alcance digital del mundo. Más visibilidad = más clientes = mejores ventas por unidad.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="bg-card border border-border/60 rounded-2xl p-8 md:p-10 transition-all duration-300 hover:border-primary/20">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div className="flex justify-center">
                  <div className="relative">
                    <img src={jakePaulChef} alt="Jake Paul — Embajador Dog Haus" className="w-full max-w-sm rounded-2xl" width={500} height={500} />
                    <div className="absolute -bottom-3 -right-3 bg-accent text-accent-foreground px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                      Board of Directors
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-foreground/70 text-base leading-relaxed">
                    <strong className="text-foreground">Jake Paul</strong> — boxeador y empresario con <strong className="text-foreground">27M+ seguidores</strong> — firmó para abrir <strong className="text-foreground">25 locales</strong> y se unió al <strong className="text-foreground">Board of Directors</strong>. Ya tiene 3 abiertos en Texas con expansión a Florida, Ohio y Puerto Rico.
                  </p>
                  <p className="text-foreground/70 text-base leading-relaxed">
                    Creó <strong className="text-foreground">"El Gallo Sauce"</strong> para el menú. Sus peleas se transmiten en vivo en todos los restaurantes: <strong className="text-foreground">"Fight Night Haus Parties"</strong>.
                  </p>
                  <blockquote className="border-l-2 border-accent pl-5 py-2">
                    <p className="text-foreground italic leading-relaxed">
                      "El contenido es rey. Un TikToker de comida cambia el curso de un negocio para siempre."
                    </p>
                    <p className="text-foreground/60 text-xs mt-2">— Jake Paul, Food On Demand</p>
                  </blockquote>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {[
                      { num: '27M+', label: 'Seguidores IG' },
                      { num: '25', label: 'Locales firmados' },
                      { num: '3', label: 'Ya abiertos (TX)' },
                      { num: '10+', label: 'Planeados 2025' },
                    ].map((item) => (
                      <div key={item.label} className="bg-secondary/50 border border-border/40 rounded-xl p-3 text-center transition-all duration-300 hover:-translate-y-1 hover:border-accent/20">
                        <p className="text-xl font-bold text-gradient-gold font-mono-nums">{item.num}</p>
                        <p className="text-foreground/60 text-[10px] mt-1">{item.label}</p>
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
            <video src="/video-doghaus-2.mp4" controls playsInline preload="metadata" className="w-full rounded-2xl border border-border/40 shadow-lg" />
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      {/* ═══ 13. FAQ ═══ */}
      <section className="py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="text-center mb-12">
              <p className="text-primary tracking-[0.2em] uppercase text-xs mb-3 font-semibold">Resuelve tus Dudas</p>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">PREGUNTAS <span className="text-gradient-primary">FRECUENTES</span></h2>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-3">
              {faqItems.map((item, i) => (
                <details key={i} open={item.defaultOpen} className="group bg-card border border-border/60 rounded-xl overflow-hidden transition-all duration-300 hover:border-primary/20">
                  <summary className="flex items-center justify-between cursor-pointer px-6 py-5 text-foreground font-semibold text-base list-none">
                    <span>{item.q}</span>
                    <span className="text-primary text-xl leading-none transition-transform duration-300 group-open:rotate-45 flex-shrink-0 ml-4">+</span>
                  </summary>
                  <div className="px-6 pb-5 text-foreground/70 text-base leading-relaxed whitespace-pre-line border-t border-border/30 pt-4">
                    {item.a}
                  </div>
                </details>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>



      {/* Footer */}
      <footer className="py-14 border-t border-border/30">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 mb-3">
            <span className="text-lg sm:text-xl font-bold">HAK CAPITAL</span>
            <span className="text-foreground/30 hidden sm:inline">×</span>
            <span className="text-lg sm:text-xl font-bold">DOG HAUS BIERGARTEN</span>
          </div>
          <p className="text-foreground/60 text-sm mb-4">Inversión en franquicias premium — México 2026</p>
          <p className="text-foreground/25 text-xs mt-6 max-w-lg mx-auto">
            © {new Date().getFullYear()} HAK Capital & Brand Management. Información exclusiva para Inversionistas Calificados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing4;
