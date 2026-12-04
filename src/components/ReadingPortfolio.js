import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUp, ArrowUpRight, ChevronDown, Code2, Github, Linkedin, Pause, Play } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import ReadingGuide, { Dragon } from './ReadingGuide';
import './ReadingPortfolio.css';

const sectionOrder = [1, 2, 6, 7, 8, 3];
const textSectionOrder = [1, 7, 8, 3];
const TechnologyIcons = lazy(() => import('./EditorialQualifications').then(module => ({ default: module.TechnologyIcons })));
const sectionId = index => `reading-section-${index}`;

function ProfessionalLinks({ en }) {
  const newTab = en ? 'opens in a new tab' : 'abre em nova aba';
  return <div className="editorial-social">
    <a href="https://github.com/felipe-santos-swengineer" target="_blank" rel="noreferrer"
      aria-label={`GitHub (${newTab})`}><Github size={17} aria-hidden="true" /> GitHub</a>
    <a href="https://www.linkedin.com/in/felipe-santos-rodrigues/" target="_blank" rel="noreferrer"
      aria-label={`LinkedIn (${newTab})`}><Linkedin size={17} aria-hidden="true" /> LinkedIn</a>
    <a href="https://wa.me/5588998378028" target="_blank" rel="noreferrer"
      aria-label={`WhatsApp (${newTab})`}><FaWhatsapp size={17} aria-hidden="true" /> WhatsApp</a>
  </div>;
}

export default function ReadingPortfolio({ language, places, renderSection, menuOpen, setMenuOpen, voiceEnabled, musicRef }) {
  const en = language === 'en-US';
  const [activeSection, setActiveSection] = useState('');
  const [effectsPaused, setEffectsPaused] = useState(false);
  const [guidedSection, setGuidedSection] = useState(null);
  const root = useRef(null);
  const navigation = useRef(null);
  const guideFrame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(guideFrame.current), []);

  useEffect(() => {
    const container = root.current;
    const nav = navigation.current;
    if (!container || !nav) return;
    const updateOffset = () => container.style.setProperty('--editorial-nav-height', `${nav.offsetHeight}px`);
    updateOffset();
    const size = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateOffset) : null;
    size?.observe(nav);
    const sections = [...container.querySelectorAll('[data-editorial-section]')];
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => {
        const visible = entries.find(entry => entry.isIntersecting);
        if (visible) setActiveSection(visible.target.id);
      }, { rootMargin: '-23% 0px -66% 0px' })
      : null;
    sections.forEach(section => observer?.observe(section));
    const textObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add('editorial-text-arrived');
          currentObserver.unobserve(target);
        });
      }, { rootMargin: '0px 0px -15% 0px' })
      : null;
    const observedTexts = new WeakSet();
    const observeTexts = () => {
      container.querySelectorAll('.editorial-lead, [data-reading-text] :is(.story, .career-entry) > p').forEach(paragraph => {
        if (observedTexts.has(paragraph)) return;
        observedTexts.add(paragraph);
        textObserver?.observe(paragraph);
      });
    };
    const contentObserver = textObserver && typeof MutationObserver !== 'undefined'
      ? new MutationObserver(observeTexts)
      : null;
    observeTexts();
    contentObserver?.observe(container, { childList: true, subtree: true });
    return () => {
      size?.disconnect();
      observer?.disconnect();
      textObserver?.disconnect();
      contentObserver?.disconnect();
    };
  }, []);

  const goToSection = id => {
    setActiveSection(id);
    if (window.matchMedia?.('(max-width: 800px)').matches) setMenuOpen(false);
  };
  const sectionLink = (id, label) => (
    <a href={`#${id}`} key={id} onClick={() => goToSection(id)}
      aria-current={activeSection === id ? 'location' : undefined}>{label}</a>
  );
  const guidedNavigation = (index, id) => {
    goToSection(sectionId(index));
    setGuidedSection(index);
    cancelAnimationFrame(guideFrame.current);
    guideFrame.current = requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: 'start' });
    });
  };

  return <div className="editorial" data-effects-paused={effectsPaused} ref={root}>
    <nav className="editorial-index" ref={navigation} aria-label={en ? 'Portfolio sections' : 'Seções do portfólio'}>
      <button type="button" className="editorial-index-toggle" aria-expanded={menuOpen}
        aria-controls="reading-menu-panel" onClick={() => setMenuOpen(open => !open)}>
        {menuOpen ? (en ? 'Collapse menu' : 'Recolher menu') : (en ? 'Open menu' : 'Abrir menu')}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="reading-menu-panel" className="editorial-index-panel" data-expanded={menuOpen}
        aria-hidden={!menuOpen} inert={!menuOpen}>
        <div className="editorial-index-viewport">
          <div className="editorial-index-links">
            {sectionOrder.map(index => sectionLink(sectionId(index), places[index].section))}
          </div>
        </div>
      </div>
    </nav>

    <section className="editorial-hero" aria-labelledby="editorial-name">
      <div className="editorial-hero-copy">
        <p className="editorial-role">{en ? 'Software Engineer · Full-stack Developer' : 'Engenheiro de Software · Desenvolvedor Full-stack'}</p>
        <h1 id="editorial-name">Felipe <span>Santos</span></h1>
        <p className="editorial-lead">{en
          ? 'I build web and mobile applications across the stack, from user interfaces to API integrations and relational databases.'
          : 'Desenvolvo aplicações web e mobile de ponta a ponta, da interface à integração de APIs e a bancos de dados relacionais.'}</p>
        <div className="editorial-hero-actions">
          <a className="editorial-primary" href="#reading-section-2">{en ? 'View projects' : 'Ver projetos'} <ArrowDownRight size={19} aria-hidden="true" /></a>
          <a className="editorial-secondary" href="#reading-section-3">{en ? 'Get in touch' : 'Entrar em contato'} <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <ProfessionalLinks en={en} />
      </div>
      <div className="editorial-stack">
        <div className="editorial-stack-screen">
          <div className="editorial-stack-heading">
            <h2><Code2 size={20} aria-hidden="true" />{en ? 'Technologies' : 'Tecnologias'}</h2>
            <button type="button" className="editorial-effects-toggle"
              onClick={() => setEffectsPaused(paused => !paused)}>
              {effectsPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              {effectsPaused ? (en ? 'Resume effects' : 'Retomar efeitos') : (en ? 'Pause effects' : 'Pausar efeitos')}
            </button>
          </div>
          <Suspense fallback={null}>
            <div className="editorial-stack-viewport">
              <div className="editorial-stack-track">
                <TechnologyIcons />
                <div className="editorial-stack-repeat" aria-hidden="true"><TechnologyIcons /></div>
              </div>
            </div>
          </Suspense>
        </div>
      </div>
    </section>

    <div className="editorial-sections">
      {sectionOrder.map(index => (
        <section className="editorial-section" id={sectionId(index)} tabIndex={-1}
          aria-labelledby={`editorial-title-${index}`} data-editorial-section
          data-reading-text={textSectionOrder.includes(index) ? '' : undefined} key={index}>
          <h2 id={`editorial-title-${index}`}>
            {guidedSection === index && <span className="reading-guide-marker"><Dragon pointing /></span>}
            {places[index].section}
          </h2>
          {renderSection(index)}
        </section>
      ))}
    </div>

    <footer className="editorial-footer">
      <div className="editorial-footer-brand"><span aria-hidden="true">FS</span> Felipe Santos</div>
      <a href="#editorial-top">{en ? 'Back to top' : 'Voltar ao topo'} <ArrowUp size={16} aria-hidden="true" /></a>
    </footer>
    <ReadingGuide key={language} language={language} places={places} voiceEnabled={voiceEnabled}
      musicRef={musicRef} onNavigate={guidedNavigation} />
  </div>;
}
