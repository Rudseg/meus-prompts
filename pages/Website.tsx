import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Shield, CheckCircle, Menu, X, Lock, Cpu, Radio, Eye, Server, Phone, ArrowRight, Star, CreditCard, ChevronRight, MapPin, Mail, Instagram, Facebook, Linkedin, Image as ImageIcon, MessageCircle, ChevronLeft, Calendar, User, Tag, Clock, ThumbsUp, Award, Zap, Truck, Loader2 } from 'lucide-react';
import { Button, Card, Input } from '../components/Common';
import { useData } from '../contexts/DataContext';

// --- COMPONENTS DO SITE ---

const PublicNavbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Início', path: '/' },
    { name: 'Sobre', path: '/about' },
    { name: 'Serviços', path: '/services' },
    { name: 'Planos', path: '/plans' },
    { name: 'Blog', path: '/blog' },
  ];

  const isActive = (path: string) => location.pathname === path || (path === '/blog' && location.pathname.startsWith('/blog'));

  return (
    <header className="bg-slate-900 shadow-md sticky top-0 z-50 font-sans border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="relative w-12 h-12 flex items-center justify-center">
               <Shield className="w-full h-full text-blue-600 fill-slate-900 stroke-[1.5]" />
               <span className="absolute text-xl font-black text-blue-600 font-sans tracking-tighter mt-0.5">R</span>
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-2xl font-black text-white tracking-widest leading-none uppercase">RUDSEG</span>
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">Sistemas de Segurança</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className={`text-sm font-bold uppercase tracking-wide transition-all hover:-translate-y-0.5 ${isActive(link.path) ? 'text-blue-500 border-b-2 border-blue-600' : 'text-slate-300 hover:text-white'}`}
              >
                {link.name}
              </Link>
            ))}
            <Button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-sm font-bold uppercase text-xs shadow-lg shadow-blue-900/20 transition-transform hover:scale-105 border-none" variant="primary">
              Área do Cliente
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-300 hover:text-white">
              {isOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800 absolute w-full shadow-xl z-50">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-3 rounded-md text-base font-bold uppercase ${isActive(link.path) ? 'bg-slate-800 text-blue-500' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4">
              <Button onClick={() => navigate('/login')} className="w-full justify-center bg-blue-600 text-white font-bold uppercase rounded-sm" variant="primary">
                Área do Cliente
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

const Footer: React.FC = () => {
  const { websiteData } = useData();
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-8 font-sans border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Coluna 1 */}
          <div>
            <div className="flex items-center gap-2 mb-6">
               <div className="relative w-8 h-8 flex items-center justify-center">
                   <Shield className="w-full h-full text-blue-600 fill-slate-900 stroke-[1.5]" />
                   <span className="absolute text-sm font-black text-blue-600 font-sans mt-0.5">R</span>
               </div>
               <span className="text-xl font-bold text-white uppercase tracking-widest">RUDSEG</span>
            </div>
            {/* Usando o primeiro slide como texto padrão se necessário, ou um fixo */}
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              {websiteData.about.description.substring(0, 120)}...
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-slate-500 hover:text-blue-500 transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-slate-500 hover:text-blue-500 transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-slate-500 hover:text-blue-500 transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Coluna 2 */}
          <div>
            <h3 className="text-white font-bold mb-6 uppercase text-sm tracking-wider border-b border-slate-800 pb-2 inline-block">Serviços</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/services" className="hover:text-blue-400 transition-colors">Monitoramento 24h</Link></li>
              <li><Link to="/services" className="hover:text-blue-400 transition-colors">Portaria Remota</Link></li>
              <li><Link to="/services" className="hover:text-blue-400 transition-colors">Instalação de CFTV</Link></li>
              <li><Link to="/services" className="hover:text-blue-400 transition-colors">Controle de Acesso</Link></li>
              <li><Link to="/services" className="hover:text-blue-400 transition-colors">Alarmes Inteligentes</Link></li>
            </ul>
          </div>

          {/* Coluna 3 */}
          <div>
            <h3 className="text-white font-bold mb-6 uppercase text-sm tracking-wider border-b border-slate-800 pb-2 inline-block">Institucional</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-blue-400 transition-colors">Sobre a Rudseg</Link></li>
              <li><Link to="/blog" className="hover:text-blue-400 transition-colors">Blog & Notícias</Link></li>
              <li><Link to="/plans" className="hover:text-blue-400 transition-colors">Nossos Planos</Link></li>
              <li><Link to="/login" className="hover:text-blue-400 transition-colors">Área do Cliente</Link></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Trabalhe Conosco</a></li>
            </ul>
          </div>

          {/* Coluna 4 */}
          <div>
            <h3 className="text-white font-bold mb-6 uppercase text-sm tracking-wider border-b border-slate-800 pb-2 inline-block">Contato</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-slate-400">{websiteData.contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-slate-400">{websiteData.contact.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-slate-400">{websiteData.contact.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Rudseg Sistemas de Segurança. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all">
             <span className="text-[10px] text-slate-600">Desenvolvido por Jaweb</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FloatingSupportButton: React.FC = () => {
  return (
    <a 
      href="#" 
      onClick={(e) => { e.preventDefault(); alert("Olá! Como podemos ajudar com sua segurança hoje?"); }}
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg flex items-center gap-3 transition-transform hover:scale-105 group border-4 border-white/10"
    >
      <MessageCircle className="w-6 h-6" />
      <span className="font-bold hidden md:inline pr-2">Falar com Atendente</span>
    </a>
  );
};

export const WebsiteLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <FloatingSupportButton />
      <Footer />
    </div>
  );
};

// --- COMPONENTE CARROSSEL DE SERVIÇOS ---
const ServicesCarousel: React.FC = () => {
    const { websiteData } = useData();
    const serviceIcons = {
      'cftv': Eye, 'portaria': Radio, 'alarme': Shield, 'acesso': Lock, 'redes': Server, 'manutencao': Cpu
    };
    const [currentIndex, setCurrentIndex] = useState(0);
    const [visibleCount, setVisibleCount] = useState(3);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) setVisibleCount(1);
            else if (window.innerWidth < 1024) setVisibleCount(2);
            else setVisibleCount(3);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const serviceList = websiteData.services.items.length > 0 ? websiteData.services.items : [
      { id: '1', title: "Monitoramento 24h", description: "Vigilância constante para sua tranquilidade.", imageUrl: "" },
      { id: '2', title: "Portaria Remota", description: "Controle de acesso seguro e econômico.", imageUrl: "" },
      { id: '3', title: "Controle de Acesso", description: "Gestão inteligente de entrada e saída.", imageUrl: "" },
    ];

    const maxIndex = Math.max(1, Math.ceil(serviceList.length / visibleCount));

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % maxIndex);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + maxIndex) % maxIndex);
    };

    const getVisibleServices = () => {
        const start = currentIndex * visibleCount;
        const visible = [];
        for (let i = 0; i < visibleCount; i++) {
            visible.push(serviceList[(start + i) % serviceList.length]);
        }
        return visible;
    };

    return (
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-4">
               <div className="inline-flex items-center gap-2 text-slate-400 mb-2">
                  <Shield className="w-5 h-5" />
               </div>
               <h2 className="text-3xl font-light text-slate-600 uppercase tracking-wide">Nossos Serviços</h2>
               <div className="w-16 h-1 bg-blue-600 mx-auto mt-2 rounded-full"></div>
            </div>
            
            <div className="flex items-center gap-4 mt-12">
                <button onClick={prevSlide} className="p-2 rounded-full hover:bg-blue-50 text-blue-600 transition-colors z-10"><ChevronLeft className="w-8 h-8" /></button>
                
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getVisibleServices().map((item, idx) => {
                         const Icon = serviceIcons[item.id as keyof typeof serviceIcons] || Shield;
                         return (
                            <div key={idx} className="bg-white border border-gray-100 rounded-lg p-8 shadow-sm hover:shadow-xl transition-all duration-300 group text-center h-full flex flex-col items-center hover:-translate-y-1">
                                <div className="w-16 h-16 mb-6 text-slate-800 group-hover:text-blue-600 transition-colors bg-slate-50 group-hover:bg-blue-50 rounded-full flex items-center justify-center">
                                    <Icon className="w-8 h-8" strokeWidth={1.5} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-3 group-hover:text-blue-600 transition-colors uppercase">{item.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1">
                                    {item.description}
                                </p>
                                <Link to="/services" className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:gap-2 transition-all uppercase border-b-2 border-transparent hover:border-blue-600 pb-0.5">
                                    Saiba mais <ArrowRight className="w-3 h-3" />
                                </Link>
                            </div>
                         );
                    })}
                </div>

                <button onClick={nextSlide} className="p-2 rounded-full hover:bg-blue-50 text-blue-600 transition-colors z-10"><ChevronRight className="w-8 h-8" /></button>
            </div>
            
            {/* Dots */}
            <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: maxIndex }).map((_, idx) => (
                    <button 
                        key={idx} 
                        onClick={() => setCurrentIndex(idx)}
                        className={`w-2 h-2 rounded-full transition-colors ${idx === currentIndex ? 'bg-blue-600 w-4' : 'bg-gray-300'}`}
                    />
                ))}
            </div>
        </div>
    );
};


// --- PÁGINAS ---

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { websiteData, posts, loadingPosts } = useData();
  
  // Carrossel Hero (Agora Dinâmico com Título/Desc por Slide)
  const [currentHeroImageIndex, setCurrentHeroImageIndex] = useState(0);
  
  // Fallback if no slides
  const slides = websiteData.hero.slides && websiteData.hero.slides.length > 0 
    ? websiteData.hero.slides 
    : [{
        id: 'default',
        title: 'SEGURANÇA ELETRÔNICA',
        subtitle: 'Proteção inteligente para quem mais importa.',
        bgImage: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=2070'
    }];

  const nextHeroSlide = () => {
      setCurrentHeroImageIndex((prev) => (prev + 1) % slides.length);
  };

  const prevHeroSlide = () => {
      setCurrentHeroImageIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
      const timer = setInterval(() => {
          setCurrentHeroImageIndex((prev) => (prev + 1) % slides.length);
      }, 6000);
      return () => clearInterval(timer);
  }, [slides.length]);

  const scrollToContact = () => {
      const contactSection = document.getElementById('contact-form');
      if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
      }
  };

  const reasons = [
    { icon: Clock, title: "Suporte 24h", desc: "Central de monitoramento ativa 24 horas por dia, 7 dias por semana." },
    { icon: CheckCircle, title: "Tecnologia de Ponta", desc: "Utilizamos os equipamentos mais modernos do mercado mundial." },
    { icon:  Award, title: "Experiência Comprovada", desc: "Anos de atuação protegendo patrimônios e vidas com excelência." },
    { icon: ThumbsUp, title: "Equipamentos Líderes", desc: "Parceria com as melhores marcas globais de segurança eletrônica." },
    { icon: User, title: "Atendimento Personalizado", desc: "Projetos desenhados especificamente para a sua necessidade." },
    { icon: Zap, title: "Resposta Rápida", desc: "Equipes táticas prontas para atuação imediata em eventos de alarme." },
  ];

  const latestPosts = posts.slice(0, 4);

  return (
    <div className="animate-fade-in font-sans">
      {/* Hero Section Dinâmico */}
      <section className="relative h-[700px] flex items-center justify-center overflow-hidden bg-slate-900 group">
        {/* Background Slide */}
        <div className="absolute inset-0 z-0">
          {slides.map((slide, idx) => (
              <div key={slide.id} className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentHeroImageIndex ? 'opacity-100' : 'opacity-0'}`}>
                  <img 
                    src={slide.bgImage} 
                    alt={slide.title} 
                    className="w-full h-full object-cover absolute inset-0"
                  />
                  {/* Overlay para garantir legibilidade do texto */}
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/95"></div>
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
              </div>
          ))}
        </div>
        
        {/* Arrow Navigation */}
        {slides.length > 1 && (
            <>
                <button onClick={prevHeroSlide} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white z-20 p-2 hover:bg-black/20 rounded-full transition-all">
                    <ChevronLeft className="w-10 h-10" />
                </button>
                <button onClick={nextHeroSlide} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white z-20 p-2 hover:bg-black/20 rounded-full transition-all">
                    <ChevronRight className="w-10 h-10" />
                </button>
            </>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-900/50 border border-blue-500/30 backdrop-blur-sm text-blue-400 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in-up">
                <Shield className="w-3 h-3" /> Tecnologia em Segurança
            </div>
            
            {/* Texto Dinâmico do Slide Atual */}
            <div className="relative h-48 flex flex-col items-center justify-center transition-all duration-500">
                {slides.map((slide, idx) => (
                    <div key={slide.id} className={`absolute transition-all duration-700 transform ${idx === currentHeroImageIndex ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                        <h1 className="text-4xl md:text-7xl font-black text-white leading-tight mb-6 uppercase tracking-tight drop-shadow-2xl">
                          {slide.title}
                        </h1>
                        <p className="text-lg md:text-2xl text-slate-200 mb-10 max-w-4xl mx-auto font-light drop-shadow-md leading-relaxed">
                          {slide.subtitle}
                        </p>
                    </div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                <button 
                    className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold uppercase tracking-widest rounded-sm shadow-lg shadow-blue-900/30 transition-transform hover:-translate-y-1 border-none z-30" 
                    onClick={scrollToContact}
                >
                    Solicitar Orçamento
                </button>
                <Button 
                    className="px-8 py-4 bg-transparent border-2 border-white text-white hover:bg-white hover:text-slate-900 text-sm font-bold uppercase tracking-widest rounded-sm transition-all hover:-translate-y-1 z-30" 
                    onClick={() => navigate('/services')}
                >
                    Conheça Nossas Soluções
                </Button>
            </div>
        </div>

        {/* Indicators */}
        {slides.length > 1 && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                {slides.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`h-1 rounded-full cursor-pointer transition-all duration-300 ${idx === currentHeroImageIndex ? 'bg-blue-600 w-12' : 'bg-slate-600 w-6 hover:bg-slate-400'}`}
                        onClick={() => setCurrentHeroImageIndex(idx)}
                    ></div>
                ))}
            </div>
        )}
      </section>

      {/* Parceiros Section */}
      <section className="py-16 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">Quem confia na Rudseg</p>
              
              <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-60 hover:opacity-100 transition-all duration-500 grayscale hover:grayscale-0">
                  {websiteData.partners && websiteData.partners.length > 0 ? websiteData.partners.map(partner => (
                      <div key={partner.id} className="flex flex-col items-center">
                          {partner.logoUrl ? (
                              <img src={partner.logoUrl} alt={partner.name} className="h-10 md:h-14 object-contain" />
                          ) : (
                              <div className="text-xl font-bold text-slate-400 font-sans uppercase">
                                  {partner.name}
                              </div>
                          )}
                      </div>
                  )) : (
                      <p className="text-slate-300 text-sm">Parceiros em destaque</p>
                  )}
              </div>
          </div>
      </section>

      {/* Serviços (Carrossel) */}
      <section className="py-24 bg-slate-50">
          <ServicesCarousel />
      </section>

      {/* Diferenciais (Grid) */}
      <section className="py-0 relative bg-slate-900 text-white">
          <div className="flex flex-col lg:flex-row h-full">
              {/* Imagem Lateral */}
              <div className="lg:w-2/5 h-[500px] lg:h-auto relative overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover opacity-60 hover:scale-105 transition-transform duration-[20s]" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-transparent"></div>
                  <div className="absolute inset-0 flex flex-col justify-center p-12 lg:p-16">
                       <div className="w-12 h-1 bg-blue-600 mb-6"></div>
                       <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
                           Por que escolher a <span className="text-blue-500">Rudseg?</span>
                       </h2>
                       <p className="text-slate-300 text-lg leading-relaxed">
                           Combinamos tecnologia avançada com profissionais altamente treinados para garantir a proteção do que é mais importante para você.
                       </p>
                  </div>
              </div>

              {/* Grid de Razões */}
              <div className="lg:w-3/5 bg-slate-800 p-8 md:p-20">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
                      {reasons.map((item, idx) => (
                          <div key={idx} className="flex gap-5 items-start group">
                              <div className="shrink-0 w-14 h-14 bg-slate-700 rounded-lg flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-lg border border-slate-600">
                                  <item.icon className="w-7 h-7" strokeWidth={1.5} />
                              </div>
                              <div>
                                  <h3 className="font-bold text-white text-lg mb-2 group-hover:text-blue-400 transition-colors">{item.title}</h3>
                                  <p className="text-sm text-slate-400 leading-relaxed group-hover:text-slate-300">
                                      {item.desc}
                                  </p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </section>

      {/* CTA Strip */}
      <section className="py-16 bg-blue-800 relative overflow-hidden border-t border-blue-700">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between relative z-10">
              <div className="text-center md:text-left mb-8 md:mb-0">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Proteja seu patrimônio agora mesmo</h2>
                  <p className="text-blue-100">Solicite um orçamento sem compromisso com nossos consultores.</p>
              </div>
              <button 
                  className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 py-4 uppercase tracking-wider shadow-xl rounded-sm border-none transition-colors"
                  onClick={scrollToContact}
              >
                  Solicitar Orçamento
              </button>
          </div>
      </section>

      {/* Formulário de Contato */}
      <section id="contact-form" className="py-24 bg-white">
          <div className="max-w-4xl mx-auto px-4">
               <div className="text-center mb-12">
                   <h2 className="text-3xl text-slate-900 font-bold mb-3 uppercase">Contato</h2>
                   <p className="text-slate-500">Agende uma visita técnica ou tire suas dúvidas.</p>
                   <div className="w-16 h-1 bg-blue-600 mx-auto mt-6 rounded-full"></div>
               </div>
               
               <form className="space-y-6 bg-slate-50 p-8 md:p-12 rounded-2xl shadow-sm border border-slate-100" onSubmit={(e) => { e.preventDefault(); alert("Solicitação enviada!"); }}>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nome</label>
                           <input type="text" className="w-full border border-slate-200 rounded bg-white p-3 text-sm focus:border-blue-500 outline-none focus:ring-1 focus:ring-blue-500 transition-all" required />
                       </div>
                       <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Telefone</label>
                           <input type="tel" className="w-full border border-slate-200 rounded bg-white p-3 text-sm focus:border-blue-500 outline-none focus:ring-1 focus:ring-blue-500 transition-all" required />
                       </div>
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-slate-500 uppercase mb-2">E-mail</label>
                       <input type="email" className="w-full border border-slate-200 rounded bg-white p-3 text-sm focus:border-blue-500 outline-none focus:ring-1 focus:ring-blue-500 transition-all" required />
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Mensagem</label>
                       <textarea rows={4} className="w-full border border-slate-200 rounded bg-white p-3 text-sm focus:border-blue-500 outline-none focus:ring-1 focus:ring-blue-500 transition-all"></textarea>
                   </div>
                   
                   <div className="text-center pt-4">
                       <Button type="submit" className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 text-white px-12 py-4 uppercase font-bold text-sm tracking-wider rounded-sm shadow-lg">
                           Enviar Mensagem
                       </Button>
                   </div>
               </form>
          </div>
      </section>

      {/* Blog Teaser */}
      <section className="py-24 bg-slate-50 relative z-10">
         <div className="max-w-7xl mx-auto px-4 text-center">
             <div className="inline-flex items-center justify-center gap-2 text-slate-400 mb-2">
                 <Radio className="w-5 h-5" />
             </div>
             <h2 className="text-2xl text-slate-600 font-light mb-12 uppercase tracking-wide">Últimas Notícias</h2>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
                 {loadingPosts ? (
                    <div className="col-span-full flex justify-center items-center h-40">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                    </div>
                 ) : latestPosts.length > 0 ? latestPosts.map(post => (
                     <div key={post.id} className="group cursor-pointer bg-white rounded-lg p-3 shadow-sm border border-slate-100 hover:shadow-md transition-all" onClick={() => navigate(`/blog/${post.id}`)}>
                         <div className="overflow-hidden rounded-sm mb-4 h-40 bg-slate-100 relative">
                             <img src={post.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                             <div className="absolute bottom-0 left-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 uppercase">
                                 {post.category || 'Notícia'}
                             </div>
                         </div>
                         <h3 className="font-bold text-slate-900 text-sm mb-2 h-10 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">{post.title}</h3>
                         <p className="text-xs text-slate-500 line-clamp-3 mb-4">{post.excerpt}</p>
                         <span className="text-xs font-bold text-blue-600 flex items-center gap-1 border-b border-blue-100 pb-1 w-fit group-hover:border-blue-600 transition-all">LER ARTIGO <ChevronRight className="w-3 h-3"/></span>
                     </div>
                 )) : (
                    <div className="col-span-full text-center text-gray-500">
                        Nenhum artigo publicado ainda.
                    </div>
                 )}
             </div>
         </div>
      </section>
    </div>
  );
};

export const Blog: React.FC = () => {
    const { posts, loadingPosts } = useData();
    const navigate = useNavigate();

    return (
        <div className="animate-fade-in">
             <div className="bg-slate-50 py-20 text-center">
                <h1 className="text-4xl font-bold text-slate-900 mb-4">Blog & Notícias</h1>
                <p className="text-slate-600 max-w-2xl mx-auto">
                    Fique por dentro das novidades sobre segurança eletrônica, tecnologia e dicas de proteção.
                </p>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                {loadingPosts ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map(post => (
                            <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group flex flex-col" onClick={() => navigate(`/blog/${post.id}`)}>
                                <div className="h-48 overflow-hidden relative">
                                    <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-blue-600 uppercase tracking-wide">
                                        {post.category || 'Geral'}
                                    </div>
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-slate-600 text-sm mb-4 line-clamp-3 flex-1">
                                        {post.excerpt}
                                    </p>
                                    <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-100">
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(post.date).toLocaleDateString()}</span>
                                        <span className="flex items-center gap-1"><User className="w-3 h-3"/> {post.author}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {posts.length === 0 && (
                            <div className="col-span-full text-center py-20">
                                <p className="text-slate-500">Nenhum artigo publicado ainda.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export const BlogPostView: React.FC = () => {
    const { posts, loadingPosts } = useData();
    const { id } = useParams();
    const navigate = useNavigate();
    const post = posts.find(p => p.id === id);

    if (loadingPosts) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
            </div>
        );
    }

    if (!post) return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Artigo não encontrado</h2>
            <Button onClick={() => navigate('/blog')}>Voltar ao Blog</Button>
        </div>
    );

    return (
        <div className="animate-fade-in bg-white min-h-screen">
            {/* Header Image */}
            <div className="h-[400px] w-full relative">
                <img src={post.imageUrl} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="max-w-4xl px-6 text-center text-white">
                        <div className="inline-block bg-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mb-4">
                            {post.category}
                        </div>
                        <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">{post.title}</h1>
                        <div className="flex items-center justify-center gap-6 text-sm text-slate-200">
                             <span className="flex items-center gap-2"><User className="w-4 h-4"/> {post.author}</span>
                             <span className="flex items-center gap-2"><Calendar className="w-4 h-4"/> {new Date(post.date).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-6 py-16">
                <Button variant="ghost" onClick={() => navigate('/blog')} className="mb-8 pl-0 hover:bg-transparent text-slate-500 hover:text-blue-600">
                    <ChevronLeft className="w-4 h-4 mr-1" /> Voltar para o Blog
                </Button>
                
                <div className="prose prose-lg prose-slate max-w-none">
                    <p className="font-semibold text-xl text-slate-700 mb-8 border-l-4 border-blue-500 pl-4 italic">
                        {post.excerpt}
                    </p>
                    {post.content.split('\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-4 text-slate-600 leading-relaxed">
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const About: React.FC = () => {
    const { websiteData } = useData();
    return (
        <div className="animate-fade-in">
            <div className="bg-slate-50 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="relative">
                            <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-100 rounded-full opacity-50 blur-xl"></div>
                            <img src={websiteData.about.imageUrl} className="rounded-lg shadow-2xl relative z-10" />
                            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-slate-900 rounded-lg -z-0"></div>
                        </div>
                        <div>
                            <h2 className="text-4xl font-bold text-slate-900 mb-6">{websiteData.about.title}</h2>
                            <div className="w-16 h-1 bg-blue-600 mb-8"></div>
                            <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
                                {websiteData.about.description}
                            </p>
                            <div className="mt-8 grid grid-cols-2 gap-6">
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-6 h-6 text-blue-600" />
                                    <span className="font-medium text-slate-700">Monitoramento 24/7</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-6 h-6 text-blue-600" />
                                    <span className="font-medium text-slate-700">Equipe Tática</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-6 h-6 text-blue-600" />
                                    <span className="font-medium text-slate-700">Projetos Personalizados</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-6 h-6 text-blue-600" />
                                    <span className="font-medium text-slate-700">Tecnologia de Ponta</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const Services: React.FC = () => {
    const { websiteData } = useData();
    const serviceIcons = {
      'cftv': Eye, 'portaria': Radio, 'alarme': Shield, 'acesso': Lock, 'redes': Server, 'manutencao': Cpu
    };

    return (
        <div className="animate-fade-in">
            <div className="bg-slate-900 py-20 text-center">
                <h1 className="text-4xl font-bold text-white mb-4">Nossas Soluções</h1>
                <p className="text-slate-300 max-w-2xl mx-auto">
                    Conheça o portfólio completo de serviços para proteger sua casa, condomínio ou empresa.
                </p>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {websiteData.services.items.map((service) => {
                        const Icon = serviceIcons[service.id as keyof typeof serviceIcons] || Shield;
                        return (
                            <div key={service.id} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 group">
                                <div className="w-14 h-14 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <Icon className="w-7 h-7" strokeWidth={1.5} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-4">{service.title}</h3>
                                <p className="text-slate-600 leading-relaxed mb-6">
                                    {service.description}
                                </p>
                                <ul className="space-y-2 mb-6">
                                    <li className="flex items-center gap-2 text-sm text-slate-500">
                                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Instalação Profissional
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-500">
                                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Suporte Técnico
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-500">
                                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Garantia Estendida
                                    </li>
                                </ul>
                                <Button className="w-full">Solicitar Cotação</Button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export const Plans: React.FC = () => {
    const { websiteData } = useData();
    const plans = websiteData.plans || [];

    return (
        <div className="animate-fade-in bg-slate-50 min-h-screen">
            <div className="bg-slate-900 py-20 text-center">
                <h1 className="text-4xl font-bold text-white mb-4">Planos de Monitoramento</h1>
                <p className="text-slate-300 max-w-2xl mx-auto">
                    Escolha a proteção ideal para sua necessidade com o melhor custo-benefício.
                </p>
            </div>
            {/* Removida a margem negativa para evitar sobreposição com o header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"> 
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {plans.map((plan, idx) => {
                        const isRecommended = plan.recommended;
                        return (
                            <div 
                                key={idx} 
                                className={`
                                    bg-white rounded-2xl shadow-xl relative flex flex-col transition-all duration-300 hover:shadow-2xl
                                    ${isRecommended 
                                        ? 'border-4 border-blue-600 ring-4 ring-blue-100/50' // Efeito de destaque moderno
                                        : 'border border-gray-200'
                                    }
                                `}
                            >
                                {isRecommended && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-center py-1 px-6 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg z-20">
                                        ⭐ MAIS POPULAR
                                    </div>
                                )}
                                
                                {/* Ajustado o padding superior para dar espaço ao banner */}
                                <div className={`p-8 text-center border-b border-gray-100 ${isRecommended ? 'pt-16' : 'pt-8'}`}>
                                    <h3 className="text-2xl font-extrabold text-slate-900 mb-2">{plan.name}</h3>
                                    <div className="flex items-center justify-center gap-1 mt-4">
                                        <span className="text-lg text-slate-500 mt-2">R$</span>
                                        <span className="text-6xl font-black text-slate-900">{plan.price}</span>
                                        <span className="text-lg text-slate-500 self-end mb-2">/mês</span>
                                    </div>
                                </div>
                                
                                <div className="p-8 flex-1 space-y-4">
                                    <p className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4 border-b pb-2">O que está incluso:</p>
                                    <ul className="space-y-4">
                                        {plan.features.map((feat, i) => (
                                            <li key={i} className="flex items-start gap-3 text-slate-600">
                                                <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                                <span className="text-base">{feat}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                
                                <div className="p-8 pt-0 mt-auto">
                                    <Button 
                                        className={`w-full py-4 uppercase font-bold tracking-wider text-sm ${isRecommended ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 hover:bg-slate-800'}`}
                                    >
                                        Assinar Agora
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};