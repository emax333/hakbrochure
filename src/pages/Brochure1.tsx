import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, TrendingUp, Shield, FileText, Users, Building2, MapPin,
  ChevronDown, DollarSign, Briefcase, BarChart3, Award, Utensils, Beer, Star,
} from 'lucide-react';
import MetaPixel from '@/components/MetaPixel';
import MetaPixel2 from '@/components/MetaPixel2';
import RegistroInversion from '@/components/RegistroInversion';
import heroFoodAsset from '@/assets/hero-doghaus-food.png.asset.json';
import biergartenAsset from '@/assets/doghaus-biergarten-restaurant.png.asset.json';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const scrollToForm = () => document.getElementById('registro')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
const scrollToComo = () => document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const serif = "font-['Instrument_Serif'] italic font-normal tracking-tight";
const sans = "font-['Inter']";

const EMERALD = '#009A6E';

const PLANES = [
  {
    name: 'Entrada',
    price: '$312,500',
    range: '$312,500 – $500,000 MXN',
    shares: '25 acciones Serie B',
    pref: '$37,500',
    variable: '$31,250',
    total: '$68,750',
  },
  {
    name: 'Growth',
    price: '$500,000',
    range: '$500,000 – $1,000,000 MXN',
    shares: '40 acciones Serie B',
    pref: '$60,000',
    variable: '$50,000',
    total: '$110,000',
  },
  {
    name: 'Premium',
    price: '$1,000,000',
    range: '$1,000,000 – $2,000,000 MXN',
    shares: '80 acciones Serie B',
    pref: '$120,000',
    variable: '$100,000',
    total: '$220,000',
    best: true,
  },
  {
    name: 'VIP',
    price: '$2,000,000+',
    range: 'Acceso anticipado',
    shares: '160+ acciones Serie B',
    pref: '$240,000+',
    variable: '$200,000+',
    total: '$440,000+',
  },
];

const FAQS = [
  { q: '¿Qué tipo de inversión es?', a: 'Es una participación accionaria Serie B dentro de Fondo HAK 1, un vehículo privado diseñado para participar en el desarrollo de 5 unidades Dog Haus en México.' },
  { q: '¿Qué obtengo a cambio?', a: 'Acciones Serie B, participación conforme a tu número de acciones, acceso a reportes y derecho a flujo conforme a la estructura del fondo.' },
  { q: '¿Son 5 franquicias?', a: 'Sí. Fondo HAK 1 está diseñado para participar en la primera fase de 5 unidades Dog Haus en México. La operación, apertura y calendario pueden variar conforme a permisos, construcción, contratos y condiciones comerciales.' },
  { q: '¿El rendimiento está garantizado?', a: 'No. El rendimiento es objetivo y estimado. No es renta fija. El resultado depende del desempeño operativo, ventas, costos, apertura de unidades y condiciones de mercado.' },
  { q: '¿Cuándo empieza el flujo?', a: 'El flujo preferente objetivo está proyectado a partir de la tercera unidad operativa, conforme al desempeño del proyecto y documentos de la ronda.' },
  { q: '¿Tengo que operar el restaurante?', a: 'No. La operación diaria la realiza el equipo operador.' },
  { q: '¿Puedo vender o heredar mis acciones?', a: 'Sí, conforme a los documentos legales, estatutos y condiciones aplicables de la sociedad.' },
  { q: '¿Cuál es el monto mínimo?', a: 'Desde $312,500 MXN, equivalente a 25 acciones Serie B.' },
  { q: '¿Puedo comprar una franquicia completa?', a: 'Sí. También existe la opción de franquicia completa con inversión aproximada de $13.5M a $15M MXN.' },
];

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em]" style={{ color: EMERALD }}>
    <span className="inline-block w-8 h-px bg-current opacity-60" />
    <span>{children}</span>
  </div>
);

const Brochure1 = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Fondo HAK 1 · Ronda Privada — 5 Franquicias Dog Haus';
  }, []);

  return (
    <div className={`${sans} min-h-screen bg-[#050505] text-white antialiased`}>
      <MetaPixel />
      <MetaPixel2 />

      {/* HERO + FORM */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={heroFoodAsset.url} alt="Dog Haus" className="w-full h-full object-cover opacity-[0.18]" />
          <div className="absolute inset-0 bg-gradient-to-br from-black via-[#050505] to-[#0a0f0d]" />
          <div
            className="absolute inset-0 opacity-40"
            style={{ background: `radial-gradient(circle at 85% 10%, ${EMERALD}22, transparent 55%)` }}
          />
          <div
            className="absolute inset-0 opacity-30"
            style={{ background: `radial-gradient(circle at 10% 90%, ${EMERALD}18, transparent 50%)` }}
          />
          <div
            className="absolute inset-0 opacity-20"
            style={{ background: `radial-gradient(ellipse at 50% 50%, ${EMERALD}14, transparent 60%)` }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 pt-8 pb-12 lg:pt-10 lg:pb-16">
          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-6 lg:gap-8 items-start">
            {/* LEFT: Hero text framed */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="rounded-3xl border border-white/[0.06] bg-white/[0.015] backdrop-blur-sm p-6 md:p-8 lg:p-8"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.22em] mb-5"
                style={{ borderColor: `${EMERALD}55`, color: EMERALD, background: `${EMERALD}0d` }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: EMERALD }} />
                Fondo HAK 1 · Ronda Activa · Socios Fundadores
              </div>

              <h1 className="text-[2rem] sm:text-4xl lg:text-[3rem] xl:text-[3.4rem] leading-[1.04] tracking-tight mb-5 font-black">
                Una sola inversión.<br />
                <span className={serif} style={{ color: EMERALD, fontStyle: 'italic' }}>
                  Participa en 5 franquicias
                </span><br />
                Dog Haus sin operar el negocio.
              </h1>

              <p className="text-sm lg:text-base text-white/60 mb-5 max-w-xl leading-relaxed">
                Conviértete en socio accionista <span className="text-white font-medium">Serie B</span> del Fondo HAK 1 y participa en un portafolio de <span className="text-white font-medium">5 unidades Dog Haus</span> operadas por un equipo experto.
              </p>

              <ul className="space-y-2 mb-6 max-w-xl">
                {[
                  'Inversión desde $312,500 MXN',
                  'Participación accionaria Serie B',
                  '5 franquicias Dog Haus · Fondo HAK 1',
                  'Rendimiento objetivo 22% anual',
                  '12% preferente + variable por desempeño',
                  'Formalización ante notario público',
                  'Sin operar el negocio',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: EMERALD }} />
                    <span className="text-[14px] text-white/85">{t}</span>
                  </li>
                ))}
              </ul>


              <div className="hidden lg:flex flex-wrap gap-3">
                <button
                  onClick={scrollToForm}
                  className="rounded-full py-4 px-7 font-semibold text-sm text-black transition hover:opacity-90 shadow-[0_10px_40px_-10px_rgba(29,158,117,0.6)]"
                  style={{ background: EMERALD }}
                >
                  Solicitar información privada →
                </button>
                <button
                  onClick={scrollToComo}
                  className="rounded-full py-4 px-7 border border-white/15 text-white font-medium text-sm hover:bg-white/5 transition"
                >
                  Ver cómo funciona
                </button>
              </div>

              <p className="text-[11px] text-white/40 mt-6 max-w-xl leading-relaxed">
                Información privada para inversionistas interesados. Cupo sujeto a disponibilidad de acciones Serie B.
              </p>

              <button
                onClick={scrollToForm}
                className="lg:hidden w-full mt-8 rounded-full py-4 px-6 font-semibold text-sm text-black shadow-xl"
                style={{ background: EMERALD }}
              >
                Solicitar información privada ↓
              </button>
            </motion.div>

            {/* RIGHT: Form framed */}
            <motion.div
              id="registro"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:sticky lg:top-6 pb-24 lg:pb-0 rounded-3xl border border-white/[0.06] bg-white/[0.015] backdrop-blur-sm p-5 md:p-7"
            >
              <RegistroInversion variant="hero" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CREDIBILITY STRIP */}
      <section className="relative border-y border-white/5 bg-black py-8 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-70"
          style={{ background: `radial-gradient(ellipse at 50% 50%, ${EMERALD}18, transparent 65%)` }}
        />
        <div className="relative max-w-6xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { num: '+50', label: 'Sucursales en EE.UU.' },
            { num: '22%', label: 'Rendimiento objetivo' },
            { num: '100%', label: 'Ante notario público' },
            { num: '15', label: 'Años de trayectoria' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.015] py-4 px-2 backdrop-blur-sm">
              <p className={`text-3xl md:text-4xl ${serif}`} style={{ color: EMERALD }}>{s.num}</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/40 mt-1.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como-funciona" className="relative py-20 lg:py-28 px-5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at 15% 30%, ${EMERALD}18, transparent 55%), radial-gradient(circle at 90% 80%, ${EMERALD}10, transparent 50%)` }} />
        <div className="relative max-w-6xl mx-auto">
          <div className="max-w-2xl mb-14">
            <SectionLabel>El proceso</SectionLabel>
            <h2 className="text-4xl lg:text-6xl font-black mt-4 leading-[1.05] tracking-tight">
              Cómo <span className={serif} style={{ color: EMERALD }}>funciona.</span>
            </h2>
            <p className="text-white/60 mt-4 text-lg">
              Una estructura simple para participar en 5 unidades Dog Haus sin operar restaurantes.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: DollarSign, n: '01', title: 'Inviertes', text: 'Desde $312,500 MXN adquieres acciones Serie B del Fondo HAK 1. Tu participación queda documentada mediante el proceso legal correspondiente.' },
              { icon: Briefcase, n: '02', title: 'HAK desarrolla y opera', text: 'El equipo operador se encarga de ubicación, construcción, apertura, personal, proveedores, marketing y operación diaria.' },
              { icon: Building2, n: '03', title: 'Participas en 5 unidades', text: 'Tu inversión forma parte de un modelo diseñado para desarrollar 5 franquicias Dog Haus en México dentro de la primera fase de expansión.' },
              { icon: BarChart3, n: '04', title: 'Recibes flujo proyectado', text: 'El flujo preferente objetivo inicia a partir de la tercera unidad operativa, conforme al desempeño del proyecto y documentos de la ronda.' },
            ].map(({ icon: Icon, n, title, text }) => (
              <motion.div
                key={n}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={fadeUp}
                className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 hover:border-white/20 transition-colors"
              >
                <div className="flex items-center justify-between mb-5">
                  <Icon className="h-6 w-6" style={{ color: EMERALD }} />
                  <span className={`text-3xl ${serif} text-white/15`}>{n}</span>
                </div>
                <h3 className="font-semibold text-base mb-2">{title}</h3>
                <p className="text-[13px] text-white/55 leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ÁNGULO DIFERENTE */}
      <section className="relative py-20 lg:py-28 px-5 bg-black overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 80% 20%, ${EMERALD}1f, transparent 55%)` }} />
        <div className="relative max-w-5xl mx-auto rounded-3xl border border-white/[0.06] bg-white/[0.015] p-6 md:p-12 backdrop-blur-sm">
          <div className="mb-12 max-w-3xl">
            <SectionLabel>El ángulo diferente</SectionLabel>
            <h2 className="text-4xl lg:text-6xl font-black mt-4 leading-[1.05] tracking-tight">
              No compras una sola franquicia.<br />
              <span className={serif} style={{ color: EMERALD }}>Participas en un portafolio de 5.</span>
            </h2>
          </div>
          <p className="text-white/65 max-w-3xl mb-10 text-lg leading-relaxed">
            Comprar una franquicia completa puede requerir entre <span className="text-white font-medium">$13.5M y $15M MXN</span>, además de operación, personal, administración y supervisión diaria.
            Fondo HAK 1 permite participar como socio accionista Serie B en un portafolio de <span className="text-white font-medium">5 unidades Dog Haus</span>, sin encargarte de operar el negocio.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Una sola inversión', 'Participación en 5 unidades', 'Operación delegada', 'Acciones Serie B',
              'Estructura preferente', 'Activos físicos reales', 'Reportes trimestrales', 'Formalización notarial'].map((b) => (
              <div key={b} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-[13px] text-white/75">
                {b}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANES DE INVERSIÓN */}
      <section id="planes" className="relative py-20 lg:py-28 px-5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 0%, ${EMERALD}22, transparent 55%), radial-gradient(circle at 10% 80%, ${EMERALD}14, transparent 55%)` }} />
        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel><span className="mx-auto">Planes de inversión</span></SectionLabel>
            <h2 className="text-4xl lg:text-6xl font-black mt-4 leading-[1.05] tracking-tight">
              Elige tu punto de <span className={serif} style={{ color: EMERALD }}>entrada.</span>
            </h2>
            <p className="text-white/60 mt-4 max-w-2xl mx-auto">
              Proyección objetivo anual por rango de participación en Fondo HAK 1.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLANES.map((p) => (
              <motion.div
                key={p.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="relative rounded-2xl p-6 border flex flex-col bg-gradient-to-b from-[#0e1f19] to-[#0a0a0a]"
                style={{
                  borderColor: p.best ? EMERALD : `${EMERALD}55`,
                  boxShadow: p.best ? `0 0 28px -6px ${EMERALD}44` : `0 0 20px -8px ${EMERALD}22`,
                }}
              >
                {p.best && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-black flex items-center gap-1"
                    style={{ background: EMERALD }}
                  >
                    <Star className="h-3 w-3" /> Mejor balance
                  </div>
                )}
                <div className="mb-1">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">{p.name}</p>
                </div>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className={`text-4xl ${serif}`} style={{ color: p.best ? EMERALD : '#fff' }}>{p.price}</span>
                </div>
                <p className="text-[11px] text-white/40 mt-1">{p.range}</p>
                <p className="text-[12px] text-white/70 mt-3 pb-4 border-b border-white/5">{p.shares}</p>

                <div className="space-y-2.5 mt-4 flex-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="text-white/50">Preferente 12%</span>
                    <span className="text-white font-medium">{p.pref}</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-white/50">Variable objetivo</span>
                    <span className="text-white font-medium">{p.variable}</span>
                  </div>
                  <div className="flex justify-between text-[13px] pt-3 border-t border-white/5">
                    <span className="text-white/70">Total anual promedio</span>
                    <span className="font-bold" style={{ color: EMERALD }}>{p.total}</span>
                  </div>
                </div>

                <button
                  onClick={scrollToForm}
                  className={`mt-6 w-full rounded-full py-3 text-sm font-semibold transition ${
                    p.best
                      ? 'text-black hover:opacity-90'
                      : 'border border-white/15 text-white hover:bg-white/5'
                  }`}
                  style={p.best ? { background: EMERALD } : undefined}
                >
                  Solicitar información
                </button>
              </motion.div>
            ))}
          </div>

          {/* FRANQUICIA COMPLETA */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mt-6 rounded-2xl border border-white/10 bg-gradient-to-r from-[#0a0a0a] to-[#0f0f0f] p-6 lg:p-8 flex flex-col md:flex-row md:items-center gap-5"
          >
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-1">Opción alternativa</p>
              <h3 className="text-2xl font-black">
                Franquicia <span className={serif} style={{ color: EMERALD }}>completa</span>
              </h3>
              <p className="text-white/60 text-sm mt-2 max-w-2xl">
                Adquiere una unidad Dog Haus completa. Inversión aproximada de <span className="text-white font-medium">$13.5M – $15M MXN</span>. Operación exclusiva y personalizada.
              </p>
            </div>
            <button
              onClick={scrollToForm}
              className="rounded-full py-3.5 px-7 border border-white/20 text-white font-semibold text-sm hover:bg-white/5 transition whitespace-nowrap"
            >
              Consultar franquicia completa →
            </button>
          </motion.div>

          <p className="text-[11px] text-white/35 text-center max-w-3xl mx-auto leading-relaxed mt-10">
            Las cifras son proyecciones estimadas. No representan rendimiento garantizado. El resultado depende del desempeño operativo, apertura de unidades, ventas, costos, contratos y condiciones de mercado.
          </p>
        </div>
      </section>

      {/* PLAN 5 FRANQUICIAS */}
      <section className="relative py-20 lg:py-28 px-5 bg-black overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at 100% 50%, ${EMERALD}1c, transparent 55%), radial-gradient(circle at 0% 100%, ${EMERALD}12, transparent 50%)` }} />
        <div className="relative max-w-5xl mx-auto rounded-3xl border border-white/[0.06] bg-white/[0.015] p-6 md:p-12 backdrop-blur-sm">
          <div className="mb-12 max-w-3xl">
            <SectionLabel>Roadmap</SectionLabel>
            <h2 className="text-4xl lg:text-6xl font-black mt-4 leading-[1.05] tracking-tight">
              Primera fase:<br />
              <span className={serif} style={{ color: EMERALD }}>5 franquicias en México.</span>
            </h2>
          </div>
          <div className="space-y-3 mb-6">
            {[
              { city: 'Mérida', note: 'Primera unidad 2026', active: true },
              { city: 'CDMX', note: 'Segunda unidad proyectada' },
              { city: 'Tijuana', note: 'Tercera unidad proyectada' },
              { city: 'Riviera Maya', note: 'Cuarta unidad proyectada' },
              { city: 'Monterrey', note: 'Quinta unidad proyectada' },
            ].map((u, i) => (
              <motion.div
                key={u.city}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`flex items-center gap-4 rounded-2xl border p-5 transition ${
                  u.active ? 'bg-[#0e1f19]' : 'border-white/10 bg-[#0a0a0a]'
                }`}
                style={u.active ? { borderColor: EMERALD } : undefined}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${serif} text-lg flex-shrink-0`}
                  style={u.active
                    ? { background: EMERALD, color: '#000' }
                    : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)' }}
                >
                  0{i + 1}
                </div>
                <MapPin className="h-5 w-5 flex-shrink-0" style={{ color: u.active ? EMERALD : 'rgba(255,255,255,0.4)' }} />
                <div className="flex-1">
                  <p className="font-semibold text-white text-lg">{u.city}</p>
                  <p className="text-xs text-white/50">{u.note}</p>
                </div>
                {u.active && (
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full text-black" style={{ background: EMERALD }}>
                    Activa
                  </span>
                )}
              </motion.div>
            ))}
          </div>
          <p className="text-[11px] text-white/40 max-w-2xl">
            Las fechas pueden ajustarse conforme a permisos, construcción, operación y condiciones comerciales.
          </p>
        </div>
      </section>

      {/* DOG HAUS */}
      <section className="relative py-20 lg:py-28 px-5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 30% 50%, ${EMERALD}18, transparent 55%)` }} />
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="relative rounded-2xl overflow-hidden border border-white/10">
              <img src={biergartenAsset.url} alt="Dog Haus Biergarten" className="w-full h-auto" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <SectionLabel>La marca</SectionLabel>
            <h2 className="text-4xl lg:text-5xl font-black mt-4 mb-5 leading-[1.05] tracking-tight">
              ¿Qué es <span className={serif} style={{ color: EMERALD }}>Dog Haus</span>?
            </h2>
            <p className="text-white/65 mb-6 leading-relaxed text-lg">
              Franquicia americana de fast casual fundada en Pasadena, California, reconocida por su concepto <span className="text-white font-medium">Burgers, Brats & Brews</span>: hamburguesas, hot dogs gourmet, salchichas y cerveza artesanal.
            </p>
            <ul className="space-y-2.5">
              {[
                { icon: Award, t: 'Más de 15 años de historia' },
                { icon: Building2, t: 'Más de 50 unidades en EE.UU.' },
                { icon: Shield, t: 'Modelo franquiciado probado' },
                { icon: Utensils, t: 'Categoría fast casual / sports bar premium' },
                { icon: Beer, t: 'Expansión proyectada para México' },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-center gap-3 text-[15px] text-white/85">
                  <Icon className="h-4 w-4 flex-shrink-0" style={{ color: EMERALD }} />
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* JAKE PAUL */}
      <section className="py-16 px-5 bg-black border-y border-white/5">
        <div className="max-w-4xl mx-auto">
          <SectionLabel>Momentum de marca</SectionLabel>
          <h2 className="text-3xl lg:text-4xl font-black mt-4 mb-4 leading-tight">
            Impulso de marca <span className={serif} style={{ color: EMERALD }}>en EE.UU.</span>
          </h2>
          <p className="text-white/65 max-w-3xl leading-relaxed text-lg">
            Dog Haus ha fortalecido su presencia con alianzas estratégicas y figuras de alto alcance digital. <span className="text-white font-medium">Jake Paul</span> participa como socio de marca y franquiciatario en EE.UU., impulsando visibilidad, contenido y presencia mediática.
          </p>
        </div>
      </section>

      {/* ESTRUCTURA */}
      <section className="relative py-20 lg:py-28 px-5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at 85% 20%, ${EMERALD}1a, transparent 55%), radial-gradient(circle at 15% 90%, ${EMERALD}12, transparent 55%)` }} />
        <div className="relative max-w-6xl mx-auto rounded-3xl border border-white/[0.06] bg-white/[0.015] p-6 md:p-12 backdrop-blur-sm">
          <div className="mb-12 max-w-3xl">
            <SectionLabel>Elementos de respaldo y control</SectionLabel>
            <h2 className="text-4xl lg:text-5xl font-black mt-4 leading-[1.05] tracking-tight">
              Cómo se estructura <span className={serif} style={{ color: EMERALD }}>la inversión.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {[
              { icon: Shield, t: 'Acciones Serie B' },
              { icon: TrendingUp, t: 'Inversionistas cobran antes que operadores' },
              { icon: Building2, t: 'Participación en portafolio de 5 unidades' },
              { icon: FileText, t: 'Formalización ante notario público' },
              { icon: BarChart3, t: 'Reportes trimestrales' },
              { icon: Users, t: 'Horizonte mínimo sugerido de 24 meses' },
            ].map(({ icon: Icon, t }) => (
              <div key={t} className="rounded-2xl border border-white/[0.06] bg-[#0a0a0a] p-5 flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border"
                  style={{ background: `${EMERALD}10`, borderColor: `${EMERALD}40` }}
                >
                  <Icon className="h-5 w-5" style={{ color: EMERALD }} />
                </div>
                <p className="text-[15px] text-white/85 pt-1.5">{t}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-white/55 max-w-3xl leading-relaxed">
            La estructura Serie B está diseñada para dar prioridad de flujo a los inversionistas antes que a los operadores, conforme a los documentos legales de la ronda. Posibilidad de venta o herencia conforme a documentos legales.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 lg:py-28 px-5 bg-black">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12">
            <SectionLabel>Preguntas frecuentes</SectionLabel>
            <h2 className="text-4xl lg:text-6xl font-black mt-4 leading-[1.05] tracking-tight">
              Todo lo que <span className={serif} style={{ color: EMERALD }}>necesitas saber.</span>
            </h2>
          </div>
          <div className="space-y-2">
            {FAQS.map((f, i) => (
              <div key={i} className="border border-white/[0.08] rounded-xl bg-[#0a0a0a] overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-white/[0.02]"
                >
                  <span className="font-semibold text-[15px] text-white">{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                    style={{ color: EMERALD }}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-[14px] text-white/65 leading-relaxed border-t border-white/5 pt-4">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-24 lg:py-32 px-5 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 50%, ${EMERALD}15, transparent 60%), #050505` }}
        />
        <div className="relative max-w-3xl mx-auto text-center">
          <SectionLabel><span className="mx-auto">Da el siguiente paso</span></SectionLabel>
          <h2 className="text-4xl lg:text-6xl font-black mt-5 mb-6 leading-[1.05] tracking-tight">
            Solicita información privada de<br />
            <span className={serif} style={{ color: EMERALD }}>Fondo HAK 1.</span>
          </h2>
          <p className="text-white/65 mb-10 max-w-xl mx-auto text-lg">
            Conoce disponibilidad de acciones Serie B, estructura legal, proyección financiera y proceso de formalización.
          </p>
          <button
            onClick={scrollToForm}
            className="rounded-full py-5 px-10 text-black font-bold text-base shadow-[0_20px_60px_-10px_rgba(29,158,117,0.6)] hover:opacity-90 transition"
            style={{ background: EMERALD }}
          >
            Quiero revisar disponibilidad →
          </button>
          <p className="text-[11px] text-white/40 mt-6">
            Cupo limitado. Información sujeta a análisis, contrato y disponibilidad de la ronda.
          </p>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="py-10 px-5 bg-black border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <p className="text-[11px] text-white/40 leading-relaxed">
            <span className="text-white/70 font-semibold">Aviso importante:</span> Esta información es únicamente de carácter informativo y no constituye oferta pública de valores, asesoría financiera personalizada ni promesa de rendimiento. Toda inversión implica riesgos. Los rendimientos mencionados son objetivos estimados y están sujetos al desempeño operativo, apertura de unidades, ventas, costos, contratos y condiciones de mercado. La participación está sujeta a documentación legal, validación del perfil del inversionista y disponibilidad de acciones Serie B.
          </p>
        </div>
      </section>

      <footer className="py-6 px-5 text-center text-[11px] text-white/30 border-t border-white/5">
        © 2026 HAK Capital · Fondo HAK 1 · Información privada para inversionistas interesados.
      </footer>

      {/* STICKY MOBILE CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 p-3 bg-black/95 backdrop-blur border-t" style={{ borderColor: `${EMERALD}55` }}>
        <button
          onClick={scrollToForm}
          className="w-full rounded-full py-3.5 font-semibold text-sm text-black shadow-xl"
          style={{ background: EMERALD }}
        >
          Solicitar información privada
        </button>
      </div>
      <div className="lg:hidden h-20" />
    </div>
  );
};

export default Brochure1;
