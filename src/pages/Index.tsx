import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, Shield, Building2, Globe, Newspaper, ChevronRight, Users, Award, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import hakOffice from '@/assets/hak-office.jpg';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-background/90 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/adobe-express-OYJHe.png"
              alt="HAK Capital Logo"
              className="h-8"
            />
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#quienes" className="hover:text-foreground transition-colors">Quiénes Somos</a>
            <a href="#modelo" className="hover:text-foreground transition-colors">Modelo</a>
            <a href="#portafolio" className="hover:text-foreground transition-colors">Portafolio</a>
            <a href="#equipo" className="hover:text-foreground transition-colors">Equipo</a>
          </div>
          <Link to="/landing">
            <Button size="sm" className="bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full px-6">
              Invertir <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0">
          <img src={hakOffice} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        </div>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative container mx-auto px-4 text-center"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-2 rounded-full mb-8 uppercase tracking-widest">
            Private Equity & Brand Management
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-9xl font-bold mb-6 leading-none">
            EL NUEVO ESTÁNDAR<br />
            <span className="text-gradient-primary">EN FRANQUICIAS</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Fusionamos capital inteligente y ejecución disciplinada para transformar marcas de alto potencial en líderes indiscutibles del mercado mexicano.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/landing">
              <Button size="lg" className="bg-gradient-cta hover:opacity-90 text-primary-foreground text-lg px-10 py-6 rounded-full glow-primary">
                Explorar Oportunidad de Inversión <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <a href="https://hakcapital.com.mx/" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="text-lg px-10 py-6 rounded-full border-border hover:border-primary/40">
                Sitio Corporativo <Globe className="ml-2 h-5 w-5" />
              </Button>
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Cifras animadas */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            {[
              { num: '35+', label: 'Años de Experiencia Conjunta' },
              { num: '$250M', label: 'Capital Histórico Gestionado' },
              { num: '$67.5M', label: 'Fondo HAK 1 — 2026' },
              { num: '22%', label: 'Rendimiento Total Anual*' },
            ].map((item) => (
              <motion.div key={item.label} variants={fadeUp}>
                <p className="text-4xl md:text-6xl font-bold text-gradient-primary" style={{ fontFamily: 'Bebas Neue' }}>{item.num}</p>
                <p className="text-muted-foreground text-xs md:text-sm mt-2 uppercase tracking-wider">{item.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Quiénes Somos */}
      <section id="quienes" className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold">Quiénes Somos</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-8">
              EL PUENTE ENTRE EL CAPITAL<br />Y EL <span className="text-gradient-primary">CRECIMIENTO SOSTENIBLE</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg leading-relaxed mb-6">
              En HAK Capital somos una firma de capital privado enfocada exclusivamente en la industria de alimentos y bebidas, un sector de alta rentabilidad donde solo las marcas con estrategia, estandarización y disciplina operativa logran escalar de forma sostenible.
            </motion.p>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg leading-relaxed">
              Combinamos capital inteligente, rigor financiero y ejecución operativa de clase mundial para identificar marcas internacionales con potencial, estructurar su expansión en México y transformarlas en vehículos de inversión con flujos estables y crecimiento sostenido.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Modelo de Valor */}
      <section id="modelo" className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold">Modelo de Valor</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold">MOTORES ESTRATÉGICOS<br />DE <span className="text-gradient-primary">CRECIMIENTO</span></motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, title: 'Capital Privado', desc: 'Inversión inteligente con visión de largo plazo y alineación de intereses para maximizar el valor patrimonial de cada socio.' },
              { icon: Shield, title: 'Operación de Precisión', desc: 'Sistemas estandarizados, control de costos y ejecución consistente para garantizar eficiencia de clase mundial.' },
              { icon: Building2, title: 'Franquicias A&B Premium', desc: 'Marcas internacionales con crecimiento sólido y modelos probados, seleccionadas rigurosamente para escalar en México.' },
            ].map((item) => (
              <motion.div key={item.title} variants={fadeUp} className="bg-card border border-border rounded-2xl p-8 hover:border-primary/30 transition-all duration-300 hover:glow-primary group">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Bebas Neue' }}>{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Portafolio — Dog Haus */}
      <section id="portafolio" className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold">Portafolio Activo</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold">OPORTUNIDADES DE <span className="text-gradient-primary">INVERSIÓN</span></motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="bg-card border border-border rounded-3xl overflow-hidden max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2">
              <div className="relative">
                <img
                  src="https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/f0e761d56a1e05a6e6e7735ff49b35b9.png"
                  alt="Dog Haus México"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute top-4 left-4 bg-primary/90 text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-widest">
                  Marca Flagship
                </div>
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Bebas Neue' }}>DOG HAUS MÉXICO</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {['QSR Fast Casual', '+50 Sucursales USA', 'Jake Paul', '$1.8M AUV'].map((tag) => (
                    <span key={tag} className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full border border-primary/20">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Dog Haus Biergarten — la cadena de hot dogs gourmet más grande de USA con un Average Unit Volume de $1,846,747 USD. Ahora en expansión en México con 5 unidades planificadas.
                </p>
                <Link to="/landing">
                  <Button className="bg-gradient-cta hover:opacity-90 text-primary-foreground rounded-full px-8 w-fit">
                    Ver Oportunidad <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Fondo HAK 2 */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="bg-card border border-border rounded-3xl p-8 md:p-12 max-w-5xl mx-auto mt-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold" style={{ fontFamily: 'Bebas Neue' }}>FONDO HAK 2</h3>
                <span className="bg-accent/10 text-accent text-xs font-bold px-3 py-1 rounded-full border border-accent/20">PRÓXIMAMENTE</span>
              </div>
              <p className="text-muted-foreground">Lanzamiento Julio 2026 — Nueva marca en portafolio</p>
            </div>
            <Briefcase className="h-10 w-10 text-muted-foreground/30 flex-shrink-0" />
          </motion.div>
        </div>
      </section>

      {/* Equipo Directivo */}
      <section id="equipo" className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold">Equipo</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold">NUESTRO EQUIPO <span className="text-gradient-primary">DIRECTIVO</span></motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                img: 'https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/b8d05ab29cae2a1ca92b2aa174c66743.png',
                name: 'Hiram Alarid',
                role: 'CEO | Fundador',
                desc: '+25 años en banca, finanzas y A&B',
              },
              {
                img: 'https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/a2f0b105a7d37f635086e7035ff68231.png',
                name: 'Karim Rahme',
                role: 'COO | Socio Fundador',
                desc: '+25 años en industria restaurantera',
              },
              {
                img: 'https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/09ca5bb476d38ffe82fd4592a2c718fa.png',
                name: 'Karla Gamez',
                role: 'CMO | Partner',
                desc: '+20 años en marketing y medios',
              },
              {
                img: 'https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/78a7fbd1aa5028595077bcaffd52f884.png',
                name: 'Diana Chan',
                role: 'CCO | Partner',
                desc: '+15 años en sector bancario y financiero',
              },
            ].map((member) => (
              <motion.div key={member.name} variants={fadeUp} className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 group">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={member.img}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg" style={{ fontFamily: 'Inter' }}>{member.name}</h3>
                  <p className="text-primary text-xs font-semibold uppercase tracking-wider mt-1">{member.role}</p>
                  <p className="text-muted-foreground text-sm mt-2">{member.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Ventajas Competitivas */}
      <section className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold text-center">Ventajas Competitivas</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-12 text-center">EXPERIENCIA QUE SE TRADUCE<br />EN <span className="text-gradient-primary">RESULTADOS</span></motion.h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { icon: Award, text: '50+ años de experiencia conjunta en sectores clave' },
                { icon: TrendingUp, text: 'Retorno superior al promedio de la industria' },
                { icon: Users, text: 'Red de contactos estratégicos nivel institucional' },
                { icon: Shield, text: 'Metodología propietaria de escalamiento operativo' },
              ].map((item) => (
                <motion.div key={item.text} variants={fadeUp} className="flex items-start gap-4 bg-card border border-border rounded-xl p-6">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-foreground font-medium">{item.text}</p>
                </motion.div>
              ))}
            </div>
            <motion.div variants={fadeUp} className="mt-12 bg-card border border-primary/20 rounded-2xl p-8 text-center glow-primary">
              <blockquote className="text-xl md:text-2xl font-medium italic text-foreground">
                "En A&B, el valor no se promete: <span className="text-primary">se ejecuta.</span>"
              </blockquote>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Nota de Prensa */}
      <section className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-primary tracking-widest uppercase text-xs mb-4 font-semibold text-center">En los Medios</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold mb-12 text-center">PRENSA</motion.h2>
            <motion.a
              variants={fadeUp}
              href="https://www.eleconomista.com.mx/empresas/hak-capital-brand-management-lideran-expansion-dog-haus-mexico-20260323-804593.html"
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-card border border-border rounded-2xl p-8 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <Newspaper className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-widest mb-2 font-semibold">El Economista — Marzo 2026</p>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors" style={{ fontFamily: 'Inter' }}>
                    HAK Capital y Brand Management lideran expansión de Dog Haus en México
                  </h3>
                  <p className="text-muted-foreground">
                    La firma de capital privado HAK Capital anuncia la expansión de Dog Haus Biergarten en territorio mexicano, con planes de apertura en las principales ciudades del país.
                  </p>
                </div>
                <Globe className="h-5 w-5 text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
              </div>
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 border-t border-border/50">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6">
              ¿LISTO PARA<br /><span className="text-gradient-primary">INVERTIR?</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">
              Explora la oportunidad de convertirte en socio accionista de Dog Haus México con un rendimiento del 22% anual.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Link to="/landing">
                <Button size="lg" className="bg-gradient-cta hover:opacity-90 text-primary-foreground text-lg px-12 py-6 rounded-full glow-primary">
                  Ver Oportunidad de Inversión <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Muro Corporativo */}
      <section className="py-16 border-t border-border/50 overflow-hidden">
        <div className="container mx-auto px-4 mb-8">
          <p className="text-muted-foreground text-xs uppercase tracking-widest text-center font-semibold">Trayectoria y Experiencia</p>
        </div>
        <div className="flex gap-8 animate-marquee">
          {[
            '6b9eaa3d653a3b665c4da752b2e5446a', '3993dfdb89e641d8a6a0a8bb82661469',
            '0a0c7ed3d83bea20a0ce152414ef4ab3', 'b1f7900755c5512266e40b2200a784c6',
            '275074594c0645772df7afe7218c716f', 'c70cfaf822186186dd1377fc8ba1323e',
            '1c5201bf025c582bd58f8865bb79f5d8', '3823a52654d6cb5a453acb2201e0311d',
          ].map((id, i) => (
            <img
              key={i}
              src={`https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/${id}.png`}
              alt="Partner logo"
              className="h-10 w-auto opacity-40 hover:opacity-70 transition-opacity grayscale"
              loading="lazy"
            />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div>
              <img
                src="https://horizons-cdn.hostinger.com/b3d4ad90-80f4-4661-b26b-dd38abb2e69f/adobe-express-OYJHe.png"
                alt="HAK Capital Logo"
                className="h-10 mb-3"
              />
              <p className="text-muted-foreground text-sm">Private Equity & Brand Management</p>
            </div>
            <div className="text-center">
              <p className="text-muted-foreground text-sm">
                Torre Vertice, Oficina PB-02<br />
                Residencial Montecristo, 97133<br />
                Mérida, Yucatán, México
              </p>
            </div>
            <div className="text-right">
              <a href="mailto:info@hakcapital.com.mx" className="text-primary hover:underline text-sm block mb-1">info@hakcapital.com.mx</a>
              <a href="https://hakcapital.com.mx/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary text-sm transition-colors">hakcapital.com.mx</a>
            </div>
          </div>
          <div className="border-t border-border/50 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground/50 text-xs">
              © {new Date().getFullYear()} HAK Capital & Brand Management. Todos los derechos reservados.
            </p>
            <p className="text-muted-foreground/40 text-xs max-w-xl text-center md:text-right">
              La información es exclusiva para Inversionistas Calificados. HAK Capital no ofrece asesoramiento financiero público.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
