import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUp, ArrowUpRight, BatteryFull, ChevronDown, Code2, Github, Linkedin, Pause, Play, Signal, Wifi } from 'lucide-react';
import { FaAndroid, FaWhatsapp } from 'react-icons/fa';
import ReadingGuide, { Dragon } from './ReadingGuide';
import './ReadingPortfolio.css';

const sectionOrder = [1, 2, 6, 7, 8, 3];
const textSectionOrder = [1, 7, 8, 3];
const TechnologyIcons = lazy(() => import('./EditorialQualifications').then(module => ({ default: module.TechnologyIcons })));
const sectionId = index => `reading-section-${index}`;
const projectsPerPage = 4;

function pageForProject(projects, targetId) {
  const index = projects.findIndex(({ id }) => `reading-project-${id}` === targetId);
  return index === -1 ? null : Math.floor(index / projectsPerPage);
}

export function ProjectPreview({ project, en }) {
  const [index, setIndex] = useState(0);
  const { imagens, imagensAlt, imagensDimensoes, titulo } = project;
  const hasPreview = imagens.length > 1;
  const preview = index === 0 && hasPreview;
  const alt = i => imagensAlt?.[i] ?? `${titulo} — ${en ? 'screen' : 'tela'} ${i + 1}`;
  const image = (i, className) => {
    const [width, height] = imagensDimensoes?.[i] ?? [];
    return <img className={className} src={imagens[i]} alt={alt(i)} width={width} height={height} loading="lazy" />;
  };

  return <div className="editorial-project-preview" data-cover={preview}>
    <div className="editorial-preview-frame" aria-live="polite">
      {image(index, 'editorial-preview-current')}
      {preview && image(1, 'editorial-preview-alternate')}
    </div>
    {hasPreview && <button type="button" className="editorial-preview-next"
      onClick={() => setIndex(current => (current + 1) % imagens.length)}>
      {index === 0 ? (en ? 'View preview' : 'Ver prévia') : (en ? 'Next image' : 'Próxima imagem')}
      <span className="sr-only"> — {titulo}</span>
    </button>}
  </div>;
}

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

export default function ReadingPortfolio({ language, places, projects, renderSection, menuOpen, setMenuOpen }) {
  const en = language === 'en-US';
  const [activeSection, setActiveSection] = useState('');
  const [effectsPaused, setEffectsPaused] = useState(false);
  const [guidedSection, setGuidedSection] = useState(null);
  const root = useRef(null);
  const navigation = useRef(null);
  const [projectPage, setProjectPage] = useState(() => pageForProject(projects, window.location.hash.slice(1)) ?? 0);
  const [destination, setDestination] = useState(null);
  const pageCount = Math.ceil(projects.length / projectsPerPage);
  const firstProject = projectPage * projectsPerPage;

  useEffect(() => {
    const openLinkedProject = () => {
      const id = window.location.hash.slice(1);
      const page = pageForProject(projects, id);
      if (page === null) return;
      setProjectPage(page);
      setDestination({ id });
    };
    openLinkedProject();
    window.addEventListener('hashchange', openLinkedProject);
    return () => window.removeEventListener('hashchange', openLinkedProject);
  }, [projects]);

  useEffect(() => {
    if (!destination) return;
    const { id, updateHash } = destination;
    const target = document.getElementById(id);
    if (!target) return;
    if (updateHash && window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: 'start' });
  }, [destination]);

  useEffect(() => {
    const container = root.current;
    const nav = navigation.current;
    if (!container || !nav) return;
    const sections = [...container.querySelectorAll('[data-editorial-section]')].reverse();
    let scrollFrame = null;
    const updateProgress = () => {
      scrollFrame = null;
      const navBounds = nav.getBoundingClientRect();
      nav.style.setProperty('--editorial-menu-sky-position', `${-navBounds.left}px ${-navBounds.top}px`);
      const readingLine = navBounds.bottom + 18;
      const scrollLimit = document.documentElement.scrollHeight - window.innerHeight;
      const atBottom = scrollLimit > 0 && window.scrollY >= scrollLimit - 2;
      const section = atBottom ? sections[0] : sections.find(item => item.getBoundingClientRect().top <= readingLine);
      setActiveSection(section?.id ?? '');
      const bounds = section?.getBoundingClientRect();
      const progress = bounds ? Math.min(1, Math.max(0, (readingLine - bounds.top) / Math.max(1, bounds.height))) : 0;
      nav.style.setProperty('--reading-progress', `${atBottom ? 100 : progress * 100}%`);
    };
    const queueProgress = () => {
      if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateProgress);
    };
    const updateOffset = () => {
      container.style.setProperty('--editorial-nav-height', `${nav.offsetHeight}px`);
      queueProgress();
    };
    updateOffset();
    window.addEventListener('scroll', queueProgress, { passive: true });
    window.addEventListener('resize', queueProgress);
    const size = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateOffset) : null;
    size?.observe(nav);
    size?.observe(container);
    const textObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.dataset.readingCommand = target.textContent.trim();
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
      window.removeEventListener('scroll', queueProgress);
      window.removeEventListener('resize', queueProgress);
      if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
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
    const page = pageForProject(projects, id);
    if (page !== null) setProjectPage(page);
    setDestination({ id, updateHash: true });
  };
  const changeProjectPage = page => {
    setProjectPage(page);
    if (pageForProject(projects, window.location.hash.slice(1)) !== null) {
      window.history.replaceState(null, '', `#${sectionId(2)}`);
    }
    setDestination({ id: sectionId(2) });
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
        <h1 id="editorial-name" className="editorial-name" aria-label="Felipe Santos">
          {['Felipe', 'Santos'].map(word => <span key={word} className="editorial-name-word" aria-hidden="true">
            {Array.from(word, (letter, index) => <span key={index} data-letter={letter}>
              {letter === 'F' ? <><span className="editorial-terminal-letter">F</span><span className="editorial-terminal-code">echo F</span></>
                : letter === 'i' ? <>{'\u0131'}<FaAndroid className="editorial-android-dot" /></>
                : letter === 't' ? <><span className="editorial-requirement-letter">t</span><span className="editorial-requirement-pending" /><span className="editorial-requirement-done" /></>
                : letter === 'o' ? <>o<span className="editorial-letter-programmer">
                  <i className="editorial-programmer-head" />
                  <i className="editorial-programmer-body" />
                  <i className="editorial-programmer-legs" />
                  <i className="editorial-programmer-arm" />
                  <i className="editorial-programmer-laptop" />
                </span></>
                : letter}
            </span>)}
          </span>)}
        </h1>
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
          <div className="editorial-phone-status" aria-hidden="true">
            <Signal size={13} />
            <Wifi size={14} />
            <BatteryFull size={20} />
          </div>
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
          {renderSection(index, index === 2 ? [firstProject, firstProject + projectsPerPage] : undefined)}
          {index === 2 && pageCount > 1 && <nav className="editorial-project-pagination"
            aria-label={en ? 'Project pagination' : 'Paginação dos projetos'}>
            <button type="button" disabled={projectPage === 0} onClick={() => changeProjectPage(projectPage - 1)}>
              {en ? 'Previous' : 'Anterior'}
            </button>
            <span role="status">{en ? `Page ${projectPage + 1} of ${pageCount}` : `Página ${projectPage + 1} de ${pageCount}`}</span>
            <button type="button" disabled={projectPage === pageCount - 1} onClick={() => changeProjectPage(projectPage + 1)}>
              {en ? 'Next' : 'Próxima'}
            </button>
          </nav>}
        </section>
      ))}
    </div>

    <footer className="editorial-footer">
      <div className="editorial-footer-brand"><span aria-hidden="true">FS</span> Felipe Santos</div>
      <a href="#editorial-top">{en ? 'Back to top' : 'Voltar ao topo'} <ArrowUp size={16} aria-hidden="true" /></a>
    </footer>
    <ReadingGuide key={language} language={language} places={places} onNavigate={guidedNavigation} />
  </div>;
}
