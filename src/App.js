import { setTouchMovement } from './components/touchMovement';
import TouchInteract from './components/TouchInteract';
import { LAB_APPS, LAB_RETURN_SITE, ROCKET_SITE, labAppUrl } from './components/skyLabNavigation';
import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Compass, Volume2, VolumeX, BookOpen, ArrowUpRight, X, Footprints, Eye, EyeOff, RotateCcw, RotateCw, Accessibility, Github, Mail, Phone, Linkedin, Instagram } from 'lucide-react';
import { projetos, textos, titulosTextos } from './content';
import VillageAudio from './audio/VillageAudio';
import AudioSettings, { loadAudioSettings } from './components/AudioSettings';
import AccessibilitySettings, { loadAccessibilitySettings, useSystemReducedMotion } from './components/AccessibilitySettings';
import useModalFocus from './components/useModalFocus';
import VillageParchment from './components/VillageParchment';
import { MarketStall } from './components/MarketStalls';
import ReadingPortfolio, { ProjectPreview } from './components/ReadingPortfolio';
import PortfolioOpening, { loadPortfolioLanguage } from './components/PortfolioOpening';
import PortalArtwork from './components/PortalArtwork';
import CampaignNavigation from './components/CampaignNavigation';
import MapControlGuide from './components/MapControlGuide';
import VillagerSpeech from './audio/VillagerSpeech';
import { VILLAGER_VOICES } from './audio/villagerClips';
import { LAKE_GUIDE_VOICES } from './audio/lakeGuideVoices';
import lakeGuide from './components/lakeGuide.json';
import { TEMPLE_VOICES } from './audio/templeVoices';
import { CAVE_VOICES } from './audio/caveVoices';
import { DRAGON_VOICES } from './audio/dragonVoices';
import { PRINCESS_VOICES, CASTLE_PRINCESS_VOICES } from './audio/princessVoices';
import { KING_VOICES } from './audio/kingVoices';
import { CURSED_CASTLE_VOICES } from './audio/cursedCastleVoices';
import cursedCastleDialogue from './components/cursedCastleDialogue.json';
import princessDialogue from './components/princessDialogue.json';
import castlePrincessDialogue from './components/castlePrincessDialogue.json';
import dragonDialogue from './components/dragonDialogue.json';
import caveDialogue from './components/caveDialogue.json';
import templeDialogue from './components/templeDialogue.json';
import { RUINS_PIRATE_VOICES } from './audio/ruinsPirateVoices';
import ruinsPirate from './components/ruinsPirate.json';
import { FELIPE_LINES, FELIPE_VOICE } from './audio/felipeVoice';
import { VILLAGERS } from './components/villagers';
import english from './content.en.json';
import { ENGLISH_VOICES, ENGLISH_FELIPE_VOICE, ENGLISH_NARRATION } from './audio/englishVoices';
import welcome from './assets/audio/pt-br/narration/bem_vindo_bill_voice.mp3';
import history from './assets/audio/pt-br/narration/inicio_bill_voice.mp3';
import motivation from './assets/audio/pt-br/narration/motivacao_bill_voice.mp3';
import projectsAudio from './assets/audio/pt-br/narration/projetos_bill_voice.mp3';
import villageMusic from './assets/audio/music/village-bards-tale.mp3';
import readingMusic from './assets/audio/music/reading-forget-me-not.ogg';
import templeVillageMusic from './assets/audio/music/village-square.ogg';
import caveMusic from './assets/audio/music/cave-action.mp3';
import bossMusic from './assets/audio/music/dragon-boss.ogg';
import victoryMusic from './assets/audio/music/dragon-victory.mp3';
import cursedCastleMusic from './assets/audio/music/cursed-castle.ogg';
import omegaHangarMusic from './assets/audio/music/omega-hangar.ogg';
import nexusBattleMusic from './assets/audio/music/nexus-battle.ogg';
import { branchMaps, coreUnlocked, freshProgress } from './components/omegaProgress';
import commandAnnouncements from './components/commandAnnouncements.json';
import omegaCommandMusic from './assets/audio/music/omega-command.ogg';
import corridorMusic from './assets/audio/music/infinite-corridor.ogg';
import witchBattleMusic from './assets/audio/music/witch-battle.ogg';
import wizardChessMusic from './assets/audio/music/whispers-in-the-fog.ogg';
import { musicScene } from './audio/musicScene';
import castleMusic from './assets/audio/music/castle-kings-feast.mp3';
import kingVictoryMusic from './assets/audio/music/king-victory.mp3';
import dungeonMusic from './assets/audio/music/dungeon.wav';
import lakeMusic from './assets/audio/music/lake-ambient.wav';
import templeMusic from './assets/audio/music/temple-mystery.wav';
import rapidsMusic from './assets/audio/music/rapids-theme.wav';
import './App.css';
const VillageScene = lazy(() => import('./components/VillageScene'));
const Dungeon = lazy(() => import('./components/Dungeon'));
const Lake = lazy(() => import('./components/Lake'));
const Rapids = lazy(() => import('./components/Rapids'));
const Ruins = lazy(() => import('./components/Ruins'));
const AncientTunnel = lazy(() => import('./components/AncientTunnel'));
const TempleVillage = lazy(() => import('./components/TempleVillage'));
const DragonCave = lazy(() => import('./components/DragonCave'));
const DragonChamber = lazy(() => import('./components/DragonChamber'));
const CastleThrone = lazy(() => import('./components/CastleThrone'));
const ThroneHall = lazy(() => import('./components/ThroneHall'));
const CursedCastle = lazy(() => import('./components/CursedCastle'));
const CursedCastleCourtyard = lazy(() => import('./components/CursedCastleCourtyard'));
const InfiniteCorridor = lazy(() => import('./components/InfiniteCorridor'));


const places = [
  { name: 'Taverna do início', section: 'Minha história', icon: '⚑', texts: [0, 1, 2], audio: [welcome, history, motivation] },
  { name: 'Biblioteca do saber', section: 'Sobre mim', icon: '✧', texts: [3, 4, 5] },
  { name: 'Oficina das criações', section: 'Projetos', icon: '⚒', texts: [6], audio: [projectsAudio] },
  { name: 'Correio da vila', section: 'Contato', icon: '✉', texts: [7] },
  { name: 'Portal do oeste', section: 'Playground', icon: '\u2726', texts: [] },
  { name: 'Castelo da vila', section: 'Sal\u00e3o do trono', icon: '\u265c', texts: [] },
  { name: 'Vitrine do mercado', section: 'Tecnologias', icon: '\u2692', texts: [] },
  { name: 'Barraca da experiência', section: 'Experiência profissional', icon: '\u25c6', texts: [] },
  { name: 'Barraca da formação', section: 'Formação e cursos', icon: '\u2727', texts: [] },
];

function LanguageFlags({ language, onChange }) {
  return <div className="language-flags" role="group" aria-label={language === 'en-US' ? 'Language' : 'Idioma'}>
    <button type="button" aria-label="Português (Brasil)" title="Português (Brasil)" aria-pressed={language === 'pt-BR'} onClick={() => onChange('pt-BR')}>
      <svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#009b3a"/><path d="M14 2 26 10 14 18 2 10Z" fill="#ffdf00"/><circle cx="14" cy="10" r="4.8" fill="#002776"/><path d="M9.4 9c3.2-.6 6.5.2 9 2" fill="none" stroke="#fff" strokeWidth="1.2"/></svg>
    </button>
    <button type="button" aria-label="English (United States)" title="English (United States)" aria-pressed={language === 'en-US'} onClick={() => onChange('en-US')}>
      <svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#fff"/>{[0,3,6,9,12,15,18].map(y => <rect key={y} y={y} width="28" height="1.5" fill="#b22234"/>)}<rect width="12" height="10.5" fill="#3c3b6e"/>{[2,5,8].map(x => [2,5,8].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r=".6" fill="#fff"/>))}</svg>
    </button>
  </div>;
}

const EN_PLACES = [
  ['The opening tavern', 'My story'], ['Library of knowledge', 'About me'],
  ['Workshop of creations', 'Projects'], ['Village post office', 'Contact'],
  ['Western portal', 'Playground'], ['Village castle', 'Throne room'],
  ['Market showcase', 'Technologies'], ['Experience stall', 'Work experience'], ['Education stall', 'Education and courses'],
].map(([name, section], i) => ({ ...places[i], name, section, audio: i === 0 ? ENGLISH_NARRATION.slice(0, 3) : i === 2 ? [ENGLISH_NARRATION[3]] : undefined }));

const contacts = [
  { icon: Mail, label: { pt: 'E-mail', en: 'Email' }, text: 'felipesantosswengineer@email.com', href: 'mailto:felipesantosswengineer@email.com' },
  { icon: Phone, label: { pt: 'Telefone', en: 'Phone' }, text: '(88) 99837-8028', href: 'tel:+5588998378028' },
  { icon: Linkedin, label: { pt: 'LinkedIn', en: 'LinkedIn' }, text: 'Felipe Santos Rodrigues', href: 'https://www.linkedin.com/in/felipe-santos-rodrigues/', external: true },
  { icon: Instagram, label: { pt: 'Instagram', en: 'Instagram' }, text: '@felipe_santos_swengineer', href: 'https://www.instagram.com/felipe_santos_swengineer/', external: true },
];

function ContactLinks({ en }) {
  return <ul className="contact-links">
    {contacts.map(({ icon: Icon, label, text, href, external }) => (
      <li key={href}>
        <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}
          aria-label={`${label[en ? 'en' : 'pt']}: ${text}${external ? (en ? ' (opens in a new tab)' : ' (abre em nova aba)') : ''}`}>
          <Icon size={18} aria-hidden="true" />
          <span>{text}</span>
        </a>
      </li>
    ))}
  </ul>;
}

function CareerEntries({ text, editorial }) {
  return text?.split(/\n\s*\n/).map(block => {
    const [heading, ...description] = block.trim().split('\n');
    const [role, period] = heading.split(' | ');
    if (editorial) {
      if (!period) return null;
      const [organization, position] = role.split(' · ');
      return <li className="career-entry" key={heading}>
        <h3>{organization}</h3>
        {position && <div className="editorial-position">{position}</div>}
        <div className="career-period">{period}</div>
        <p>{description.join('\n')}</p>
      </li>;
    }
    return <div className="career-entry" key={heading}>
      <h4>{role}</h4>
      {period && <div className="career-period">{period}</div>}
      <p>{description.join('\n')}</p>
    </div>;
  });
}

const EditorialQualifications = lazy(() => import('./components/EditorialQualifications'));

function Content({ index, narrationEnabled, language = 'pt-BR', editorial = false, projectRange }) {
  const en = language === 'en-US';
  const activePlaces = en ? EN_PLACES : places;
  const activeTexts = en ? english.textos : textos;
  const activeTitles = en ? english.titulosTextos : titulosTextos;
  const activeProjects = en ? projetos.map((p, i) => ({ ...p, ...english.projetos[i] })) : projetos;
  const place = activePlaces[index];
  if (editorial && (index === 6 || index === 8)) return (
    <Suspense fallback={null}>
      <EditorialQualifications language={language} type={index === 6 ? 'technologies' : 'education'} />
    </Suspense>
  );
  if (editorial && index === 7) return (
    <ol className="editorial-timeline"><CareerEntries text={activeTexts[4]} editorial /></ol>
  );
  if (index === 7) return <MarketStall key={language} language={language} type="experience" />;
  if (index === 8) return <MarketStall key={language} language={language} type="education" />;
  if (index === 6) return <MarketStall key={language} language={language} type="technologies" />;
  if (index === 5) return <p>{en ? 'Explore the castle throne room in 3D.' : 'O castelo abriga um salão do trono que pode ser explorado em 3D.'}</p>;
  if (index === 4) return <p>{en ? 'The portal leads to the lake, the ruins and the dragon island.' : 'O portal leva ao lago, às ruínas e à ilha do dragão.'}</p>;
  const ProjectLayout = editorial ? 'div' : Fragment;
  const editorialAbout = editorial && index === 1;
  const storyIndices = editorialAbout ? [2, ...place.texts.filter(n => n !== 4)] : editorial && index === 2 ? [] : place.texts;
  const stories = storyIndices.map((n, i) => {
    const narration = editorialAbout && n === 2 ? activePlaces[0].audio?.[2] : place.audio?.[i];
    return <section className="story" key={n}>
      <h3>{activeTitles[n]}</h3>
      {narration && <label className="narration">{en ? 'LISTEN TO THE STORY' : 'OUÇA A HISTÓRIA ORIGINAL'}<audio aria-label={`${en ? 'Narration' : 'Narração'}: ${activeTitles[n]}`} controls muted={!narrationEnabled} preload="none" src={narration} onPlay={e => { if (!narrationEnabled) { e.target.pause(); return; } document.querySelectorAll('audio[data-narration]').forEach(a => { if (a !== e.target) a.pause(); }); }} data-narration /><small>{narrationEnabled ? (en ? 'Listen to this section.' : 'A gravação original acompanha os temas desta seção; o texto foi revisado para esta edição.') : (en ? 'Narration is muted. Enable it in audio settings.' : 'Narrações silenciadas. Você pode ativá-las nas configurações de áudio.')}</small></label>}
      {n === 4 ? <CareerEntries text={activeTexts[n]} /> : activeTexts[n]?.split(/\n\s*\n/).map((p, j) => (
        <Fragment key={j}>
          <p>{p.trim()}</p>
          {n === 7 && j === 0 && <ContactLinks en={en} />}
        </Fragment>
      ))}
    </section>;
  });
  return <>
    {stories}
    {index === 2 && <ProjectLayout {...(editorial ? { className: 'editorial-project-grid' } : {})}>
      {(projectRange ? activeProjects.slice(...projectRange) : activeProjects).map(p => (
      <article className="project" key={p.id} id={editorial ? `reading-project-${p.id}` : undefined} tabIndex={editorial ? -1 : undefined}>
        <h3>{p.titulo}</h3>
        <p>{p.descricao}</p>
        <dl className="project-details">
          <div><dt>{en ? 'Context and role' : 'Contexto e atuação'}</dt><dd>{p.contexto}</dd></div>
          <div><dt>{en ? 'Challenge' : 'Desafio'}</dt><dd>{p.desafio}</dd></div>
          {p.tecnologias && <div><dt>{en ? 'Technologies' : 'Tecnologias'}</dt><dd>{p.tecnologias}</dd></div>}
        </dl>
        {p.imagens.length > 0 && (editorial ? <ProjectPreview project={p} en={en} /> : (
          <div className="gallery" role="region" aria-label={`${en ? 'Images for project' : 'Imagens do projeto'} ${p.titulo}`} tabIndex={0}>
            {p.imagens.map((src, i) => (
              <img src={src} alt={p.imagensAlt?.[i] ?? `${p.titulo} — ${en ? 'screen' : 'tela'} ${i + 1}`} key={src} loading="lazy" />
            ))}
          </div>
        ))}
        {(p.github || p.link) && <div className="project-links">
          {p.github && (
            <a href={p.github} aria-label={en ? `View code for ${p.titulo} (opens in a new tab)` : `Ver código do projeto ${p.titulo} (abre em nova aba)`} target="_blank" rel="noreferrer">
              {en ? 'Explore on GitHub' : 'Explorar no GitHub'} <ArrowUpRight size={16} />
            </a>
          )}
          {p.link && (
            <a href={p.link} aria-label={en ? `Visit website for ${p.titulo} (opens in a new tab)` : `Visitar site do projeto ${p.titulo} (abre em nova aba)`} target="_blank" rel="noreferrer">
              {en ? 'Visit project' : 'Visitar projeto'} <ArrowUpRight size={16} />
            </a>
          )}
        </div>}
      </article>
      ))}
    </ProjectLayout>}
  </>;
}

const dragonCampaign = ['lake', 'rapids', 'ruins', 'passage', 'temple', 'cave', 'chamber'];
const OmegaHangar = lazy(() => import('./components/OmegaHangar'));
const NexusCore = lazy(() => import('./components/NexusCore'));
const omegaCampaign = ['omega-hangar', 'omega-command', ...branchMaps, 'omega-core'];
const castleCampaign = [
  'cursed-castle', 'cursed-castle-corridor', 'cursed-castle-courtyard',
  'cursed-castle-throne-entrance', 'cursed-castle-royal-arena',
];

export default function App({ showOpening = false, onMapReady }) {
  const [openingSetup, setOpeningSetup] = useState(() => {
    if (!showOpening) return false;
    try { return localStorage.getItem('portfolio-opening-completed') !== '1'; }
    catch { return true; }
  });
  const openingVisible = openingSetup;
  const focusAfterOpening = useRef(false);
  useEffect(() => {
    if (openingVisible || !focusAfterOpening.current) return;
    focusAfterOpening.current = false;
    document.getElementById('portfolio')?.focus({ preventScroll: true });
  }, [openingVisible]);
  const [language, setLanguage] = useState(loadPortfolioLanguage);
  const en = language === 'en-US';
  const commitId = process.env.REACT_APP_BUILD_VERSION;
  const displayedVersion = commitId && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(commitId) ? commitId.slice(0,12) : (en ? 'unavailable' : 'indisponível');
  const activePlaces = en ? EN_PLACES : places;
  const activeVillagers = en ? VILLAGERS.map((p, i) => ({ ...p, ...english.VILLAGERS[i] })) : VILLAGERS;
  const [selected, setSelected] = useState(null);
  const initialMap = useRef(null);
  if (initialMap.current === null) {
    try { const savedMap = sessionStorage.getItem('portfolio-map'); initialMap.current = savedMap === 'cursed-castle-interior' ? 'cursed-castle-courtyard' : ['cursed-castle-vestibule', 'cursed-castle-throne'].includes(savedMap) ? 'cursed-castle-throne-entrance' : savedMap || 'village'; }
    catch { initialMap.current = 'village'; }
  }
  const [omegaProgress,setOmegaProgress] = useState(freshProgress);
  const [omegaMap, setOmegaMap] = useState(() => omegaCampaign.includes(initialMap.current) ? (branchMaps.includes(initialMap.current) ? 'omega-command' : initialMap.current) : null);
  const [nexusScore,setNexusScore] = useState('decision');
  const inOmega = Boolean(omegaMap);
  const [inDungeon, setInDungeon] = useState(() => initialMap.current === 'dungeon');
  const [inCursedCastle, setInCursedCastle] = useState(() => initialMap.current === 'cursed-castle' || initialMap.current === 'cursed-castle-corridor' || initialMap.current === 'cursed-castle-courtyard' || initialMap.current === 'cursed-castle-throne-entrance' || initialMap.current === 'cursed-castle-royal-arena');
  const [inCorridor, setInCorridor] = useState(() => initialMap.current === 'cursed-castle-corridor');
  const [inCastleCourtyard, setInCastleCourtyard] = useState(() => initialMap.current === 'cursed-castle-courtyard');
  const [inRoyalArena, setInRoyalArena] = useState(() => initialMap.current === 'cursed-castle-royal-arena');
  const [kingBattle, setKingBattle] = useState(false);
  const [kingVictory, setKingVictory] = useState(false);
  const [inThroneEntrance, setInThroneEntrance] = useState(() => initialMap.current === 'cursed-castle-throne-entrance');
  const [wizardChessOpen, setWizardChessOpen] = useState(false);
  const [throneUnlocked, setThroneUnlocked] = useState(false);
  useEffect(() => {
    if (!inThroneEntrance) setThroneUnlocked(false);
  }, [inThroneEntrance]);
  const [returnFromCastleCourtyard, setReturnFromCastleCourtyard] = useState(false);
  const [inLake, setInLake] = useState(() => initialMap.current === 'lake' || initialMap.current === 'rapids');
  const [inRapids, setInRapids] = useState(() => initialMap.current === 'rapids');
  const [inRuins, setInRuins] = useState(() => initialMap.current === 'ruins' || initialMap.current === 'tunnel' || initialMap.current === 'temple' || initialMap.current === 'cave' || initialMap.current === 'chamber');
  const [inPassage, setInPassage] = useState(() => initialMap.current === 'tunnel');
  const [passageFromVillage, setPassageFromVillage] = useState(false);
  const [inTunnel, setInTunnel] = useState(() => initialMap.current === 'temple' || initialMap.current === 'cave' || initialMap.current === 'chamber');
  const [templeReached, setTempleReached] = useState(() => initialMap.current === 'temple' || initialMap.current === 'cave' || initialMap.current === 'chamber');
  const [inCave, setInCave] = useState(() => initialMap.current === 'cave' || initialMap.current === 'chamber');
  const [inChamber, setInChamber] = useState(() => initialMap.current === 'chamber');
  const [dragonBattle, setDragonBattle] = useState(false);
  const [witchEncounter, setWitchEncounter] = useState(false);
  const [dragonVictory, setDragonVictory] = useState(false);
  const [returnFromChamber, setReturnFromChamber] = useState(false);
  const [returnFromCave, setReturnFromCave] = useState(() => initialMap.current === 'cave' || initialMap.current === 'chamber');
  const [inThrone, setInThrone] = useState(() => initialMap.current === 'throne');
  useEffect(() => {
    try { sessionStorage.setItem('portfolio-map', omegaMap || (inRoyalArena ? 'cursed-castle-royal-arena' : inCorridor ? 'cursed-castle-corridor' : inThroneEntrance ? 'cursed-castle-throne-entrance' : inCastleCourtyard ? 'cursed-castle-courtyard' : inCursedCastle ? 'cursed-castle' : inDungeon ? 'dungeon' : inChamber ? 'chamber' : inCave ? 'cave' : inPassage ? 'tunnel' : inTunnel ? 'temple' : inRuins ? 'ruins' : inRapids ? 'rapids' : inLake ? 'lake' : inThrone ? 'throne' : 'village')); }
    catch { /* The map still works when browser storage is unavailable. */ }
  }, [omegaMap, inDungeon, inLake, inThrone, inRapids, inRuins, inPassage, inTunnel, inCave, inChamber, inCursedCastle, inCorridor, inCastleCourtyard, inThroneEntrance, inRoyalArena]);
  const [visited, setVisited] = useState([]);
  const [missionRound, setMissionRound] = useState(0);
  const celebrationDone = useRef(false);
  const missionComplete = visited.length === 4;
  const [audioSettings, setAudioSettings] = useState(loadAudioSettings);
  const sound = audioSettings.master;
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);
  const preferences = useRef(audioSettings);
  const audioRevision = useRef(0);
  const closeAudioPanel = useCallback(() => setAudioPanelOpen(false), []);
  const [conversation, setConversation] = useState(null);
  const [nearNpc, setNearNpc] = useState(-1);
  const [inSkyLab, setInSkyLab] = useState(false);
  const [skyLabTravel, setSkyLabTravel] = useState(null);
  const skyLabTrip = useRef(null);
  const finishSkyLabTravel = useCallback(atLab => {
    skyLabTrip.current = null;
    setSkyLabTravel(null);
    setInSkyLab(atLab);
  }, []);
  const [speaking, setSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [audioNotice, setAudioNotice] = useState('');
  const [accessibility, setAccessibility] = useState(loadAccessibilitySettings);
  const reading = accessibility.readingMode;
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const closeAccessibility = useCallback(() => setAccessibilityOpen(false), []);
  const systemReducedMotion = useSystemReducedMotion();
  const reduceMotion = accessibility.motion === 'reduce' || systemReducedMotion;
  const [campaignMenuOpen, setCampaignMenuOpen] = useState(false);
  const campaignPanel = useRef(null);
  useModalFocus(campaignPanel, () => setCampaignMenuOpen(false), campaignMenuOpen);
  const anyPanelOpen = audioPanelOpen || accessibilityOpen || campaignMenuOpen;
  const [showIntro, setShowIntro] = useState(true);
  const [readingMenuOpen, setReadingMenuOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 800);
  const [near, setNear] = useState(-1);
  const labAppNear = LAB_APPS.find(app => app.site === near);
  const nearLabel = near === ROCKET_SITE ? (en ? 'Board the FS Lab rocket' : 'Embarcar no foguete FS Lab')
    : near === LAB_RETURN_SITE ? (en ? 'Return to village' : 'Voltar à vila')
    : labAppNear ? (en ? `Open ${labAppNear.name}` : `Abrir ${labAppNear.name}`)
      : near >= 0 ? `${en ? 'Enter' : 'Entrar'}: ${activePlaces[near]?.name}` : '';
  const [resetKey, setResetKey] = useState(0);
  const [villageArrival, setVillageArrival] = useState(null);
  const [weatherMode, setWeatherMode] = useState('auto');
  const weatherModes = ['auto', 'clear', 'rain', 'snow'];
  const weatherLabels = en ? ['Automatic', 'Clear', 'Rain', 'Snow'] : ['Automático', 'Limpo', 'Chuva', 'Neve'];
  const [zoom, setZoom] = useState(1);
  const [cameraTurn, setCameraTurn] = useState(0);
  const compassDial = useRef(null);
  const keys = useRef(new Set());
  const bg = useRef(null);
  const effects = useRef(null);
  const speech = useRef(null);
  if (!speech.current) speech.current = new VillagerSpeech();
  const visits = useRef(VILLAGERS.map(() => 0));
  const npcPanel = useRef(null);
  if (!effects.current) effects.current = new VillageAudio();
  const soundRequested = useRef(audioSettings.master);
  const dialog = useRef(null);
  const previousFocus = useRef(null);
  const [parchmentClosing, setParchmentClosing] = useState(false);
  const parchmentExit = useRef(null);
  const playParchment = useCallback(cue => {
    if (preferences.current.master && preferences.current.interactions) effects.current.parchment(cue);
  }, []);
  const open = useCallback(i => {
    if (skyLabTrip.current) return;
    if (i === ROCKET_SITE || i === LAB_RETURN_SITE) {
      if ((i === ROCKET_SITE) === inSkyLab) return;
      const destination = i === ROCKET_SITE ? 'launch' : 'return';
      skyLabTrip.current = destination;
      keys.current.clear();
      speech.current.stop();
      setConversation(null);
      setNear(-1);
      setNearNpc(-1);
      setSkyLabTravel(destination);
      return;
    }
    const app = LAB_APPS.find(entry => entry.site === i);
    if (app && inSkyLab) {
      keys.current.clear();
      window.open(labAppUrl(app), '_blank', 'noopener,noreferrer');
      return;
    }
    if (inSkyLab || app) return;
    if (i === 5) { keys.current.clear(); setConversation(null); setNear(-1); setInThrone(true); return; }
    speech.current.stop();
    setConversation(null);
    previousFocus.current = document.activeElement;
    keys.current.clear();
    setSelected(i);
    playParchment('open');
    if (i < 4) setVisited(visited => [...new Set([...visited, i])]);
  }, [inSkyLab, playParchment]);
  const finishParchment = useCallback(() => {
    const exit = parchmentExit.current;
    if (!exit) return;
    parchmentExit.current = null;
    setSelected(null);
    setParchmentClosing(false);
    exit.afterClose?.();
  }, []);
  const close = afterClose => {
    if (parchmentExit.current) return;
    parchmentExit.current = { afterClose };
    keys.current.clear();
    dialog.current?.querySelectorAll('audio').forEach(audio => { if (!audio.paused) audio.pause(); });
    dialog.current?.focus({ preventScroll: true });
    playParchment('close');
    setParchmentClosing(true);
  };
  const speakNpc = useCallback((index, line) => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(a => { if (!a.paused) a.pause(); });
    setSpeaking(true); setVoiceNotice('');
    const person = en ? { ...VILLAGERS[index], ...english.VILLAGERS[index] } : VILLAGERS[index];
    speech.current.speak(person.lines[line], en ? ENGLISH_VOICES[person.name] : VILLAGER_VOICES[person.name], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Try again or read the message.' : 'Não foi possível reproduzir a fala. Tente ouvir novamente ou acompanhe a mensagem em texto.');
    });
  }, [en]);
  const speakFelipe = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    speech.current.speak(en ? english.felipe[line] : FELIPE_LINES[line], en ? ENGLISH_FELIPE_VOICE : FELIPE_VOICE, success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the message.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe a mensagem em texto.');
    });
  }, [en]);
  const speakLakeGuide = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(lakeGuide[locale][line], LAKE_GUIDE_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the message.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe a mensagem em texto.');
    });
  }, [en]);
  const speakRuinsPirate = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(ruinsPirate[locale][line], RUINS_PIRATE_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the message.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe a mensagem em texto.');
    });
  }, [en]);
  const speakTempleResident = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(templeDialogue[locale][line], TEMPLE_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the message.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe a mensagem em texto.');
    });
  }, [en]);
  const speakCaveTraveler = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(caveDialogue[locale][line], CAVE_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the message.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe a mensagem em texto.');
    });
  }, [en]);
  const getVoiceMouthLevel = useCallback(() => speech.current.mouthLevel, []);
  const getLaughMouthLevel = useCallback(boss => effects.current.laughMouthLevel?.(boss) ?? 0, []);
  const speakElder = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(dragonDialogue[locale][line], DRAGON_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the dialogue.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe o di\u00e1logo em texto.');
    });
  }, [en]);
  const speakWitch = useCallback((text, profile) => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    speech.current.speak(text, profile, () => {

    });
  }, []);
  const stopWitchVoice = useCallback(() => speech.current.stop(), []);
  const speakPrincess = useCallback((line, lines = princessDialogue, voices = PRINCESS_VOICES) => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(lines[locale][line], voices[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the dialogue.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe o di\u00e1logo em texto.');
    });
  }, [en]);
  const speakCastlePrincess = useCallback(line => speakPrincess(line, castlePrincessDialogue, CASTLE_PRINCESS_VOICES), [speakPrincess]);
  const speakKing = useCallback((line, onDone) => {
    if (!soundRequested.current || !preferences.current.voices) {
      onDone?.(false);
      return;
    }
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    const profile = KING_VOICES[locale];
    const clip = profile.clips[line];
    if (!clip) {
      setSpeaking(false);

      setVoiceNotice(en ? 'Could not play the voice. Please read the dialogue.' : 'Não foi possível reproduzir a fala. Acompanhe o diálogo em texto.');
      onDone?.(false);
      return;
    }
    speech.current.speak(clip.text, profile, success => {
      setSpeaking(false);

      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the dialogue.' : 'Não foi possível reproduzir a fala. Acompanhe o diálogo em texto.');
      onDone?.(success);
    });
  }, [en]);
  const stopKingVoice = useCallback(() => speech.current.stop(), []);
  const speakCastleArchivist = useCallback(line => {
    if (!soundRequested.current || !preferences.current.voices) return;
    speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });

    setSpeaking(true); setVoiceNotice('');
    const locale = en ? 'en-US' : 'pt-BR';
    speech.current.speak(cursedCastleDialogue[locale][line], CURSED_CASTLE_VOICES[locale], success => {
      setSpeaking(false);
      if (!success) setVoiceNotice(en ? 'Could not play the voice. Please read the dialogue.' : 'N\u00e3o foi poss\u00edvel reproduzir a fala. Acompanhe o di\u00e1logo em texto.');
    });
  }, [en]);
  const talk = useCallback(index => {
    keys.current.clear();
    const line = visits.current[index]++ % VILLAGERS[index].lines.length;
    setConversation({ index, line }); setVoiceNotice('');
    if (soundRequested.current) speakNpc(index, line);
  }, [speakNpc]);
  const endConversation = () => { speech.current.stop(); setSpeaking(false); setConversation(null); };
  const restartMission = () => {
    setVisited([]); effects.current.stopFireworks();
    celebrationDone.current = false;
    setMissionRound(round => round + 1);
  };

  useEffect(() => { if (conversation) npcPanel.current?.focus(); }, [conversation]);
  useEffect(() => {
    const handler = e => {
      if (e.key === 'Escape' && conversation && !anyPanelOpen) { speech.current.stop(); setSpeaking(false); setConversation(null); }
      if (!anyPanelOpen && !inOmega && !inDungeon && !inThrone && !inLake && !inRuins && !inCursedCastle && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement?.tagName === 'CANVAS' && e.key.toLowerCase() === 'e' && !e.repeat && selected === null && !reading && !conversation && (nearNpc >= 0 || near >= 0)) { e.preventDefault(); if (nearNpc >= 0) talk(nearNpc); else open(near); }
    };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  }, [conversation, near, nearNpc, selected, reading, talk, open, anyPanelOpen, inOmega, inDungeon, inThrone, inLake, inRuins, inCursedCastle]);

  useEffect(() => {
    const engine = effects.current;
    const background = bg.current;
    const voice = speech.current;
    const revision = audioRevision;
    background.volume = .06;
    const onNarrationPlay = event => {
      if (!event.target.hasAttribute?.('data-narration')) return;
      if (!preferences.current.master || !preferences.current.narration) event.target.pause();
      else voice.stop();
    };
    const hide = () => { if (document.hidden) { voice.stop(); engine.stopWeather?.(); engine.stopParchment(); } };
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('play', onNarrationPlay, true);
    return () => { soundRequested.current = false; revision.current++; voice.stop(); engine.dispose(); if (!background.paused) background.pause(); document.removeEventListener('visibilitychange', hide); document.removeEventListener('play', onNarrationPlay, true); };
  }, []);


  useModalFocus(dialog, () => close(), selected !== null && !anyPanelOpen);
  useEffect(() => {
    if (selected !== null || !previousFocus.current) return;
    previousFocus.current.focus();
    previousFocus.current = null;
  }, [selected]);
  const updateAudio = async (next, startMusic = true) => {
    const revision = ++audioRevision.current;
    preferences.current = next; soundRequested.current = next.master; setAudioSettings(next); setAudioNotice('');
    try { localStorage.setItem('village-audio', JSON.stringify(next)); } catch { /* Private mode can block storage. */ }
    effects.current.setChannels({ interactions: next.interactions });
    if (!next.master || !next.voices) speech.current.stop();
    document.querySelectorAll('audio[data-narration]').forEach(a => { a.muted = !next.master || !next.narration; if (a.muted && !a.paused) a.pause(); });
    if (!next.master) { effects.current.mute(); bg.current.pause(); return; }
    if (!next.music) bg.current.pause();
    const musicAttempt = next.music && startMusic ? bg.current.play().then(() => true).catch(() => false) : Promise.resolve(true);
    const effectAttempt = next.interactions ? effects.current.enable() : Promise.resolve(true);
    if (!next.interactions) effects.current.mute();
    const [effectsReady, musicReady] = await Promise.all([effectAttempt, musicAttempt]);
    if (revision !== audioRevision.current) { if (!preferences.current.master || (!preferences.current.interactions)) effects.current.mute(); if (!preferences.current.master || !preferences.current.music) bg.current.pause(); return; }
    if (!effectsReady || !musicReady) setAudioNotice(en ? 'Some sounds could not be started. Your settings were kept; try enabling master audio again.' : 'Alguns sons não puderam ser iniciados. Suas escolhas foram mantidas; tente ativar o som geral novamente.');
  };

  useEffect(() => {
    if (openingVisible) return;
    const removeActivationListeners = () => {
      window.removeEventListener('click', activate, true);
      window.removeEventListener('keydown', activate, true);
    };
    const activate = event => {
      if (!event.isTrusted) return;
      removeActivationListeners();
      if (preferences.current.master) updateAudio(preferences.current);
    };
    window.addEventListener('click', activate, true);
    window.addEventListener('keydown', activate, true);
    return removeActivationListeners;
    // Effects and any blocked music can start on the first trusted interaction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openingVisible]);

  const nexusMusic = nexusScore === 'battle' ? nexusBattleMusic : nexusScore === 'decision' ? omegaHangarMusic : omegaCommandMusic;
  const musicTracks = {
    reading: readingMusic, village: villageMusic, templeVillage: templeVillageMusic, dungeon: dungeonMusic,
    castle: castleMusic, rapids: rapidsMusic, temple: templeMusic, lake: lakeMusic, cave: caveMusic,
    boss: bossMusic, kingBattle: bossMusic, kingVictory: kingVictoryMusic, victory: victoryMusic,
    cursedCastle: cursedCastleMusic, corridor: corridorMusic, witchBattle: witchBattleMusic, wizardChess: wizardChessMusic,
    'omega-hangar': omegaHangarMusic, 'omega-command': omegaCommandMusic, 'omega-lab': omegaHangarMusic,
    'omega-reactor': omegaCommandMusic, 'omega-core': nexusMusic,
  };
  const musicTrack = musicTracks[musicScene({ reading, omegaMap, wizardChessOpen: inThroneEntrance && wizardChessOpen, inCorridor, inCursedCastle, inRoyalArena, kingBattle, kingVictory, inCastleCourtyard, witchEncounter, inDungeon, inThrone, inRapids, inChamber, dragonBattle, dragonVictory, inCave, inTunnel: inTunnel || inPassage, templeReached: inTunnel && !inPassage, inLake, inRuins })];

  useEffect(() => {
    const audio = bg.current;
    if (openingVisible || !audio || !preferences.current.master || !preferences.current.music) return;
    const revision = audioRevision.current;
    let current = true;
    audio.play().catch(error => {
      if (!current || revision !== audioRevision.current || error.name === 'NotAllowedError' || error.name === 'AbortError') return;
      setAudioNotice(en ? 'Could not start the music. Try enabling it in audio settings.' : 'Não foi possível iniciar a música. Tente ativá-la nas configurações de áudio.');
    });
    return () => { current = false; };
  }, [musicTrack, en, openingVisible]);

  useEffect(() => { if (inOmega || inDungeon || inThrone || inLake || inRuins || inCursedCastle || reading) effects.current.stopWeather?.(); }, [inOmega, inDungeon, inThrone, inLake, inRuins, inCursedCastle, reading]);

  const updateAccessibility = next => {
    keys.current.clear();
    if (next.readingMode !== accessibility.readingMode) endConversation();
    setAccessibility(next);
    try { localStorage.setItem('village-accessibility', JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
  };
  const changeLanguage = value => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); setAudioNotice(''); setLanguage(value); try { localStorage.setItem('village-language', value); } catch {} };
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const setReading = value => updateAccessibility({ ...accessibility, readingMode: value });
  const enterPortfolio = (readingMode, master) => {
    setReading(readingMode);
    updateAudio({ ...preferences.current, master }, false);
    try { localStorage.setItem('portfolio-opening-completed', '1'); } catch { /* Storage may be unavailable. */ }
    focusAfterOpening.current = true;
    setOpeningSetup(false);
  };
  const openAccessibility = () => { keys.current.clear(); setAudioPanelOpen(false); setAccessibilityOpen(true); };
  const campaignMap = inOmega ? omegaMap : inCursedCastle
    ? castleCampaign[inRoyalArena ? 4 : inThroneEntrance ? 3 : inCastleCourtyard ? 2 : inCorridor ? 1 : 0]
    : inChamber ? 'chamber' : inCave ? 'cave' : inPassage ? 'passage' : inTunnel ? 'temple' : inRuins ? 'ruins'
      : inRapids ? 'rapids' : inLake ? 'lake' : null;

  const [mapRun, setMapRun] = useState(0);
  const mapRoot = useRef(null);
  const visibleMap = campaignMap ?? (inDungeon ? 'dungeon' : inThrone ? 'throne' : 'village');
  useLayoutEffect(() => {
    if (!onMapReady) return;
    if (openingVisible || reading) {
      onMapReady(true);
      return;
    }

    const root = mapRoot.current;
    const findResult = () => Array.from(root.querySelectorAll(
      'canvas[data-map-frame-ready], [data-map-error], .scene-error, .lake-scene-error',
    )).find(element => !element.closest('[hidden], [style*="display: none"]'));

    if (findResult()) {
      onMapReady(true);
      return;
    }
    onMapReady(false);
    const observer = new MutationObserver(() => {
      if (!findResult()) return;
      observer.disconnect();
      onMapReady(true);
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-map-frame-ready', 'data-map-error', 'hidden', 'style'],
    });
    return () => observer.disconnect();
  }, [onMapReady, openingVisible, reading, visibleMap, mapRun]);
  const commandArrival = useRef(null);
  const travelCampaign = (destination, arrival = null, { skipCoreUnlock = false } = {}) => {
    if (selected !== null || audioPanelOpen || accessibilityOpen || reading || wizardChessOpen) return;
    if (destination==='omega-core' && destination!==campaignMap && !skipCoreUnlock && !coreUnlocked(omegaProgress)) return;
    if (branchMaps.includes(destination) && !omegaProgress.authorized) return;
    if (omegaMap === 'omega-hangar' && destination === 'omega-command' && arrival) {
      setOmegaProgress(progress => ({ ...progress, nextLine: 0 }));
    }
    if (omegaMap === 'omega-command' && branchMaps.includes(destination)) {
      // Entering an authorized sector concludes the command briefing, even mid-clip.
      setOmegaProgress(progress => ({ ...progress, nextLine: commandAnnouncements.length }));
    }
    setCampaignMenuOpen(false);
    setKingBattle(false);
    setKingVictory(false);
    speech.current.stop();
    setSpeaking(false);
    setVoiceNotice('');
    keys.current.clear();
    setInPassage(false);
    setPassageFromVillage(destination === 'passage' && campaignMap === 'temple');

    const dragonStage = dragonCampaign.indexOf(destination);
    const castleStage = castleCampaign.indexOf(destination);
    const returnedFromChamber = destination === 'cave' && campaignMap === 'chamber';
    if (destination === campaignMap) {
      setThroneUnlocked(false);
      setMapRun(run => run + 1);
    }
    setInLake(dragonStage === 0 || dragonStage === 1);
    setInRapids(dragonStage === 1);
    setInRuins(dragonStage >= 2);
    setInPassage(dragonStage === 3);
    setInTunnel(dragonStage >= 4);
    setInCave(dragonStage >= 5);
    setInChamber(dragonStage === 6);
    setTempleReached(dragonStage >= 3 || (destination === 'ruins' && campaignMap === 'temple'));
    setReturnFromCave(dragonStage >= 5 || (destination === 'temple' && campaignMap === 'cave'));
    setReturnFromChamber(returnedFromChamber);

    if (inOmega && !omegaCampaign.includes(destination)) setOmegaProgress(freshProgress());
    commandArrival.current = arrival;
    setOmegaMap(omegaCampaign.includes(destination) ? destination : null);
    setInCursedCastle(castleStage >= 0);
    setInCorridor(castleStage === 1);
    setInCastleCourtyard(castleStage === 2);
    setInRoyalArena(castleStage === 4);
    setInThroneEntrance(castleStage === 3);
    setInThrone(false);
    setReturnFromCastleCourtyard(castleStage > 0 || (destination === 'cursed-castle' && campaignMap === 'cursed-castle-corridor'));

    if (destination === 'village') {
      setNear(-1);
      setNearNpc(-1);
      setVillageArrival('portal');
    }
  };

  const campaign = inOmega ? omegaCampaign : inCursedCastle ? castleCampaign : dragonCampaign;
  const restartOmegaCampaign = () => {
    setOmegaProgress(freshProgress());
    setNexusScore('decision');
    travelCampaign('omega-hangar');
  };
  const stage = campaign.indexOf(campaignMap);
  const canTravelFromPortal = destination => destination &&
    (!branchMaps.includes(destination) || omegaProgress.authorized) &&
    (destination !== 'omega-core' || coreUnlocked(omegaProgress));
  const previousMap = omegaMap === 'omega-core' ? 'omega-command' : campaign[stage - 1];
  const nextCampaign = stage === campaign.length - 1;
  const nextCampaignMap = campaign === dragonCampaign ? castleCampaign[0]
    : campaign === castleCampaign ? omegaCampaign[0] : undefined;
  const commandToCore = omegaMap === 'omega-command';
  const nextMap = commandToCore ? 'omega-core'
    : nextCampaign ? nextCampaignMap : campaign[stage + 1];
  const campaignNavigation = map => map === campaignMap ? (
    <CampaignNavigation language={language} paused={anyPanelOpen || reading} hidden={map !== 'rapids' && wizardChessOpen}
      onOpen={() => { keys.current.clear(); setCampaignMenuOpen(true); }} />
  ) : undefined;

  const [gameUiHidden, setGameUiHidden] = useState(false);
  const toggleGameUi = event => {
    keys.current.clear();
    setGameUiHidden(hidden => !hidden);
    if (!gameUiHidden && event.detail > 0) {
      const dialogs = document.querySelectorAll('#portfolio :is(.npc-dialogue, [role="dialog"])');
      if (Array.from(dialogs).some(dialog => dialog.getClientRects().length)) return;
      const canvases = document.querySelectorAll('#portfolio canvas[tabindex]');
      Array.from(canvases).find(canvas => canvas.getClientRects().length)?.focus({ preventScroll: true });
    }
  };
  const backgroundInert = selected !== null || anyPanelOpen;


  return <div className={`app${reading ? ' reading-mode' : ''} text-${accessibility.textSize}${accessibility.highContrast ? ' high-contrast' : ''}${accessibility.simpleFont ? ' simple-font' : ''}${reduceMotion ? ' reduce-motion' : ''}`}>
    {openingVisible ? <PortfolioOpening en={en} setup onEnter={enterPortfolio}>
      <LanguageFlags language={language} onChange={changeLanguage} />
    </PortfolioOpening> : <>
    <a className="skip-link" href="#portfolio" tabIndex={backgroundInert ? -1 : 0} aria-hidden={backgroundInert || undefined} onClick={e => { e.preventDefault(); document.getElementById('portfolio')?.focus(); }}>{en ? 'Skip to content' : 'Pular para o conteúdo'}</a>
    <div inert={backgroundInert || undefined} aria-hidden={backgroundInert || undefined}>
    <header id={reading ? "editorial-top" : undefined} className={reading ? "editorial-header" : undefined}><a className="brand" href="#portfolio" aria-label={en ? 'Felipe Santos, home' : 'Felipe Santos, início'}><span className="brand-mark">F<span>.</span></span><span>FELIPE SANTOS<small>{en ? 'SOFTWARE ENGINEER' : 'ENGENHEIRO DE SOFTWARE'}</small></span></a><div className="header-actions"><span className="edition" title={commitId || undefined}>{reading ? (en ? 'PORTFOLIO' : 'PORTFÓLIO') : en ? '3D PORTFOLIO' : 'PORTFÓLIO 3D'} · <Github size={14} aria-hidden="true" /> <span className="sr-only">Commit </span>{displayedVersion}</span><LanguageFlags language={language} onChange={changeLanguage} /><button className={reading ? "editorial-3d-toggle" : undefined} onClick={() => { endConversation(); setReading(!reading); }}><BookOpen size={16} /><span>{reading ? (en ? '3D mode' : 'Modo 3D') : en ? 'Reading mode' : 'Modo leitura'}</span></button><button onClick={() => { keys.current.clear(); setAccessibilityOpen(false); setAudioPanelOpen(true); }} aria-label={en ? 'Audio settings' : 'Configurações de áudio'} aria-haspopup="dialog">{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}<span>{en ? 'Audio' : 'Áudio'}</span></button><div className="header-accessibility-actions"><button onClick={openAccessibility} aria-label={en ? 'Open accessibility settings' : 'Abrir acessibilidade'} aria-haspopup="dialog"><Accessibility size={18} /><span>{en ? 'Accessibility' : 'Acessibilidade'}</span></button>
      {!reading && <button type="button" className="game-ui-toggle" aria-pressed={gameUiHidden}
        aria-label={en ? 'Hide game overlays' : 'Ocultar sobreposi\u00e7\u00f5es do jogo'}
        title={gameUiHidden ? (en ? 'Show game overlays' : 'Mostrar sobreposi\u00e7\u00f5es do jogo') : (en ? 'Hide game overlays' : 'Ocultar sobreposi\u00e7\u00f5es do jogo')}
        onClick={toggleGameUi}>
        {gameUiHidden ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>}
      </div></div></header>
    <main id="portfolio" ref={mapRoot} tabIndex={-1} className={[!showIntro && !reading && 'intro-collapsed', !reading && gameUiHidden && 'game-ui-hidden'].filter(Boolean).join(' ')}>
      <div key={mapRun} hidden={reading}>
      {inThrone && <Suspense fallback={null}><ThroneHall language={language} keys={keys} onSpeak={speakFelipe} onStop={() => speech.current.stop()} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { speech.current.stop(); keys.current.clear(); setVillageArrival('castle'); setInThrone(false); }} /></Suspense>}
      {inOmega && (!reading || omegaMap==='omega-core') && <Suspense fallback={null}>
        {omegaMap==='omega-core' ? <NexusCore language={language} paused={anyPanelOpen||reading} reduceMotion={reduceMotion} campaignNavigation={campaignNavigation(omegaMap)} voiceEnabled={sound && audioSettings.voices} effectsEnabled={sound && audioSettings.interactions} background={reading ? undefined : bg} onScore={setNexusScore} onExit={()=>travelCampaign('village')} onRestartCampaign={restartOmegaCampaign} /> : <OmegaHangar key={omegaMap} map={omegaMap} mission={omegaProgress} setMission={setOmegaProgress} onTravel={travelCampaign} arrival={commandArrival.current} onEnterCommand={arrival => travelCampaign('omega-command', arrival)} voiceEnabled={sound && audioSettings.voices} effectsEnabled={sound && audioSettings.interactions} language={language} paused={anyPanelOpen} reduceMotion={reduceMotion} campaignNavigation={campaignNavigation(omegaMap)} />}
      </Suspense>}
      {inLake && !inRapids && !reading && <Suspense fallback={null}><Lake campaignNavigation={campaignNavigation('lake')} language={language} onSpeak={speakLakeGuide} onStop={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); }} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} onEnterRapids={() => { keys.current.clear(); setInRapids(true); }} onSound={event => effects.current.lake(event)} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { keys.current.clear(); setVillageArrival('portal'); setInLake(false); }} /></Suspense>}
      {inRapids && !reading && <Suspense fallback={null}><Rapids campaignNavigation={campaignNavigation('rapids')} onAdvance={() => { keys.current.clear(); setInRapids(false); setInLake(false); setInRuins(true); }} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { keys.current.clear(); setInRapids(false); }} /></Suspense>}
      {inRuins && !inPassage && !inTunnel && !reading && <div><Suspense fallback={null}><Ruins campaignNavigation={campaignNavigation('ruins')} startNearPassage={templeReached} language={language} onSound={event => effects.current.ruins?.(event)} onEnterTunnel={() => { speech.current.stop(); keys.current.clear(); effects.current.ruins?.('passage'); setPassageFromVillage(false); setTempleReached(true); setInPassage(true); }} onSpeak={speakRuinsPirate} onStop={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); }} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { keys.current.clear(); setTempleReached(false); setInRuins(false); }} /></Suspense></div>}
      {inPassage && !reading && <Suspense fallback={null}><AncientTunnel campaignNavigation={campaignNavigation('passage')} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} fromVillage={passageFromVillage} onSound={event => effects.current.ruins?.(event)} onExit={() => { keys.current.clear(); setInPassage(false); }} onArrive={() => { keys.current.clear(); setPassageFromVillage(false); setInPassage(false); setInTunnel(true); setTempleReached(true); }} onReturnCove={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); keys.current.clear(); setPassageFromVillage(false); setInPassage(false); setInRuins(true); setTempleReached(false); }} /></Suspense>}
      {inTunnel && !inCave && !reading && <Suspense fallback={null}><TempleVillage campaignNavigation={campaignNavigation('temple')} startNearCave={returnFromCave} onEnterCave={() => { speech.current.stop(); setSpeaking(false); keys.current.clear(); setReturnFromCave(true); setReturnFromChamber(false); setInCave(true); }} onSpeak={speakTempleResident} onStop={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); }} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onSound={event => effects.current.ruins?.(event)} onExit={() => { speech.current.stop(); setSpeaking(false); keys.current.clear(); effects.current.ruins?.('passage'); setReturnFromCave(false); travelCampaign('passage'); }} /></Suspense>}
      {inCave && !inChamber && !reading && <Suspense fallback={null}><DragonCave campaignNavigation={campaignNavigation('cave')} startAtChamber={returnFromChamber} onEnterChamber={() => { speech.current.stop(); setSpeaking(false); keys.current.clear(); setInChamber(true); }} onSpeak={speakCaveTraveler} onStop={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); }} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} onSound={event => effects.current.cave(event)} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { speech.current.stop(); setSpeaking(false); keys.current.clear(); setReturnFromChamber(false); setInCave(false); }}/></Suspense>}
      {inChamber && !reading && <Suspense fallback={null}><DragonChamber campaignNavigation={campaignNavigation('chamber')} onPrincessSpeak={speakPrincess} speaking={speaking} onVictoryChange={setDragonVictory} onReturnVillage={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); keys.current.clear(); setInChamber(false); setInCave(false); setInTunnel(false); setInRuins(false); setVillageArrival('portal'); }} onBattleChange={setDragonBattle} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onSpeak={speakElder} getVoiceMouthLevel={getVoiceMouthLevel} onStop={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); }} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} onSound={event => effects.current.dragon(event)} onExit={() => { speech.current.stop(); setSpeaking(false); setVoiceNotice(''); keys.current.clear(); setReturnFromChamber(true); setInChamber(false); }}/></Suspense>}
      {inCursedCastle && !inCorridor && !inCastleCourtyard && !inThroneEntrance && !inRoyalArena && !reading && <Suspense fallback={null}><CursedCastle campaignNavigation={campaignNavigation('cursed-castle')} startNearGate={returnFromCastleCourtyard} onEnterCastle={()=>{keys.current.clear();setReturnFromCastleCourtyard(true);setInCorridor(true);setInCastleCourtyard(false);}} onSound={event=>effects.current.cursedCastle?.(event)} weatherEffects={accessibility.weatherEffects} onWeather={strength=>effects.current.setWeather?.(strength)} onSpeak={speakCastleArchivist} onStop={()=>{speech.current.stop();setSpeaking(false);setVoiceNotice('');}} speaking={speaking} voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={()=>{keys.current.clear();setInCursedCastle(false);setReturnFromCastleCourtyard(false);setVillageArrival('portal');}} /></Suspense>}
      {inCorridor && !reading && <Suspense fallback={null}><InfiniteCorridor campaignNavigation={campaignNavigation('cursed-castle-corridor')} language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onSound={event=>{if(event==='monster')effects.current.dungeon?.('monsterAttack');else if(event==='cloak')effects.current.ruins?.('rune');else effects.current.cursedCastle?.(event);}} onExit={()=>{keys.current.clear();setReturnFromCastleCourtyard(true);setInCorridor(false);}} onAdvance={()=>{keys.current.clear();setInCorridor(false);setInCastleCourtyard(true);}} /></Suspense>}
      {inCastleCourtyard && !reading && <Suspense fallback={null}><CursedCastleCourtyard campaignNavigation={campaignNavigation('cursed-castle-courtyard')} onAdvance={()=>{keys.current.clear();setInCastleCourtyard(false);setInThroneEntrance(true);}} onEncounterChange={setWitchEncounter} language={language} onSpeak={speakWitch} getVoiceMouthLevel={getVoiceMouthLevel} getLaughMouthLevel={getLaughMouthLevel} onStopVoice={stopWitchVoice} voiceEnabled={sound && audioSettings.voices} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onSound={(event,onDone)=>effects.current.cursedCastle?.(event,onDone)} weatherEffects={accessibility.weatherEffects} onWeather={strength=>effects.current.setWeather?.(strength)} onExit={()=>{keys.current.clear();setReturnFromCastleCourtyard(true);setInCastleCourtyard(false);}} /></Suspense>}
      {inRoyalArena && !reading && <Suspense fallback={null}>
        <CastleThrone en={en} keys={keys} paused={anyPanelOpen || reading} reduceMotion={reduceMotion}
          voiceEnabled={sound && audioSettings.voices} voiceNotice={voiceNotice}
          onSpeak={speakKing} getVoiceMouthLevel={getVoiceMouthLevel} getLaughMouthLevel={getLaughMouthLevel} onStop={stopKingVoice}
          onPrincessSpeak={speakCastlePrincess} speaking={speaking}
          campaignNavigation={campaignNavigation(campaignMap)}
          onSound={event => (event.startsWith('king-') ? effects.current.cursedCastle?.(event) : effects.current.dungeon(event))} onBattleStart={() => setKingBattle(true)} onVictoryChange={() => setKingVictory(true)}
          onRestart={() => travelCampaign(campaignMap)}
          onReturn={() => travelCampaign('cursed-castle-throne-entrance')}
          onReturnVillage={() => travelCampaign('village')} /></Suspense>}
      {inThroneEntrance && !reading && <Suspense fallback={null}><CursedCastleCourtyard campaignNavigation={campaignNavigation('cursed-castle-throne-entrance')} interior onAdvance={() => travelCampaign('cursed-castle-royal-arena')} weatherEffects={accessibility.weatherEffects} onChessOpenChange={setWizardChessOpen} onSound={event => effects.current.ruins?.(event)} onChessPieceFocus={piece => effects.current.chessPiece?.(piece)} onChessAttack={kind => effects.current.chessAttack?.(kind)} throneUnlocked={throneUnlocked} onThroneUnlock={() => setThroneUnlocked(true)}
        language={language} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { keys.current.clear();setInThroneEntrance(false);setInCastleCourtyard(true); }} /></Suspense>}
      {inDungeon && <Suspense fallback={null}><Dungeon language={language} keys={keys} onSound={event => effects.current.dungeon(event)} paused={anyPanelOpen || reading} reduceMotion={reduceMotion} onExit={() => { keys.current.clear(); setInDungeon(false); }} /></Suspense>}
      </div>
      <div hidden={!reading && (inOmega || inDungeon || inThrone || inLake || inRuins || inCursedCastle)}>
      {reading ? <ReadingPortfolio language={language} places={activePlaces} projects={projetos}
        renderSection={(index, projectRange) => <Content language={language} index={index} narrationEnabled={sound && audioSettings.narration} editorial projectRange={projectRange} />}
        menuOpen={readingMenuOpen} setMenuOpen={setReadingMenuOpen}
      /> : <>
      <div className="intro">
        {!showIntro && !reading && <h1 className="sr-only">{en ? 'Felipe Santos portfolio' : 'Portfólio de Felipe Santos'}</h1>}
        {!reading && <button className="intro-toggle" aria-expanded={showIntro} aria-controls="intro-copy" onClick={() => setShowIntro(visible => !visible)}>{showIntro ? <EyeOff size={15} /> : <Eye size={15} />}{showIntro ? (en ? 'Hide text' : 'Ocultar texto') : (en ? 'Show text' : 'Mostrar texto')}</button>}
        <div id="intro-copy" hidden={!showIntro && !reading}><h1 className="sr-only">{en ? 'Felipe Santos portfolio' : 'Portfólio de Felipe Santos'}</h1><p>{reading ? (en ? 'Explore my background, skills, and projects in reading mode.' : 'Explore minha trajet\u00f3ria, habilidades e projetos no modo leitura.') : en ? 'For smooth navigation, the 3D experience requires a capable device. Use Reading mode for the text version.' : 'Para uma navega\u00e7\u00e3o fluida, a experi\u00eancia 3D precisa de um dispositivo com bom desempenho. Se o cen\u00e1rio estiver lento, use o Modo leitura no topo da p\u00e1gina para acessar a vers\u00e3o textual.'}</p>{!reading && <div className="intro-note"><Compass size={18} /><span>{en ? 'Choose a door to begin.' : 'Escolha uma porta para começar.'}</span></div>}</div>
      </div>

        <div className="viewport" aria-label={en ? '3D portfolio village' : 'Vilarejo tridimensional do portfólio'}>
          <Suspense fallback={null}><VillageScene inSkyLab={inSkyLab} skyLabTravel={skyLabTravel} onSkyLabArrival={finishSkyLabTravel} language={language} weatherMode={weatherMode} weatherEffects={accessibility.weatherEffects} onWeather={strength => effects.current.setWeather?.(strength)} keys={keys} compassRef={compassDial} suspendFrames={selected !== null} sceneHidden={inOmega || inDungeon || inThrone || inLake || inRuins || inCursedCastle} paused={selected !== null || anyPanelOpen || inOmega || inDungeon || inThrone || inLake || inRuins || inCursedCastle} reduceMotion={reduceMotion} ambientPaused={accessibility.pauseScene} cameraTurn={cameraTurn} onOpen={open} onNear={setNear} onTalk={talk} onNearNpc={setNearNpc} talkingNpc={conversation?.index} zoom={zoom} resetKey={resetKey} villageArrival={villageArrival} onVillageArrivalHandled={() => setVillageArrival(null)} missionRound={missionRound} missionComplete={missionComplete && !celebrationDone.current} onFirework={stage => { if (preferences.current.master && preferences.current.interactions) effects.current.firework(stage); }} onCelebrate={() => { celebrationDone.current = true; }} /></Suspense>
          {conversation && <section className="npc-dialogue" aria-label={`${en ? 'Conversation with' : 'Conversa com'} ${activeVillagers[conversation.index].name}`} tabIndex={-1} ref={npcPanel}>
            <div className="npc-dialogue-heading"><span className="npc-avatar" style={{ background: activeVillagers[conversation.index].color }}>{activeVillagers[conversation.index].name[0]}</span><div><h2>{activeVillagers[conversation.index].name}</h2><small>{activeVillagers[conversation.index].role}</small></div><button onClick={endConversation} aria-label={en ? 'End conversation' : 'Encerrar conversa'}><X size={18} /></button></div>
            <p aria-live="polite">{activeVillagers[conversation.index].lines[conversation.line]}</p>
            <div className="npc-dialogue-actions"><button disabled={!sound || !audioSettings.voices} onClick={() => { if (speaking) speech.current.stop(); else speakNpc(conversation.index, conversation.line); }}>{speaking ? (en ? 'Stop voice' : 'Parar voz') : (en ? 'Listen' : 'Ouvir mensagem')}</button><button onClick={() => talk(conversation.index)}>{en ? 'Next message' : 'Outra mensagem'} ↗</button></div>
            <small className="npc-voice-note">{voiceNotice || (!sound || !audioSettings.voices ? (en ? 'Enable NPC voices in audio settings.' : 'Ative as vozes dos NPCs nas configurações de áudio.') : (en ? 'American English voice' : `Voz ${VILLAGER_VOICES[activeVillagers[conversation.index].name].gender === 'female' ? 'feminina' : 'masculina'} · ${VILLAGER_VOICES[activeVillagers[conversation.index].name].tone.toLowerCase()}`))}</small>
          </section>}
          {!conversation && selected === null && (near >= 0 || nearNpc >= 0) && <div className="village-actions">
            {near >= 0 && <button className="village-enter" onClick={() => open(near)}>{nearLabel} <kbd>E</kbd></button>}
            {nearNpc >= 0 && <button className="villager-talk" onClick={() => talk(nearNpc)}>{en ? 'Talk to' : 'Conversar com'} {activeVillagers[nearNpc].name} <kbd>E</kbd></button>}
          </div>}
          {skyLabTravel && <div className="village-actions sky-lab-flight" role="status">{en ? 'Traveling…' : 'Em trânsito…'}</div>}
          {inSkyLab ? <MapControlGuide language={language} scene="skyLab" /> : <div className="scene-guide">
            <div className="scene-caption"><span className="live-dot" /> {en ? 'CREATORS VILLAGE' : 'VILA DOS CRIADORES'}</div>
            <div className="walk-hint"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {en ? 'or arrow keys to walk' : 'ou setas para passear'} {' '}<kbd>Shift</kbd> {en ? 'to run' : 'para correr'}</span><span className="keyboard-guide"><kbd>E</kbd> {en ? 'Interaction' : 'Interação'}</span><span className="touch-guide">{en ? 'Tap to interact' : 'Toque para interagir'}</span></div>
          </div>}
          <div className="compass" aria-label={en ? 'Compass: the arrow indicates camera direction' : 'Bússola: a seta indica a direção da câmera'}><span className="compass-north">N</span><div className="compass-face"><span className="compass-cardinal east">{en ? 'E' : 'L'}</span><span className="compass-cardinal south">S</span><span className="compass-cardinal west">{en ? 'W' : 'O'}</span><svg className="compass-needle" ref={compassDial} viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L26 22 L20 19 L14 22 Z" fill="#e2b76c"/><path d="M20 37 L14 18 L20 21 L26 18 Z" fill="#849a9d"/><circle cx="20" cy="20" r="2.1" fill="#f1e4c7"/></svg></div></div>
          <div className="camera-tools"><button className="weather-control" type="button" disabled={inSkyLab || !accessibility.weatherEffects || reduceMotion || accessibility.pauseScene} title={inSkyLab ? (en ? 'Weather is available in the village.' : 'O clima pode ser alterado na vila.') : !accessibility.weatherEffects || reduceMotion || accessibility.pauseScene ? (en ? 'Enable weather and animation in accessibility settings.' : 'Ative o clima e as animações nas configurações de acessibilidade.') : undefined} onClick={() => setWeatherMode(mode => weatherModes[(weatherModes.indexOf(mode) + 1) % weatherModes.length])} aria-label={`${en ? 'Change weather' : 'Alterar clima'}: ${weatherLabels[weatherModes.indexOf(weatherMode)]}`}><span aria-hidden="true">&#9729;</span> {en ? 'Weather' : 'Clima'}: {weatherLabels[weatherModes.indexOf(weatherMode)]}</button><button onClick={() => setResetKey(v => v + 1)}>{en ? 'Focus character' : 'Focar personagem'}</button><div className="camera-rotation"><button onClick={() => setCameraTurn(v => v - 1)} aria-label={en ? 'Rotate camera left' : 'Girar câmera para a esquerda'}><RotateCcw size={18} /></button><button onClick={() => setCameraTurn(v => v + 1)} aria-label={en ? 'Rotate camera right' : 'Girar câmera para a direita'}><RotateCw size={18} /></button></div><div className="zoom"><button onClick={() => setZoom(z => Math.min(2, z + .2))} aria-label={en ? 'Zoom in' : 'Aproximar'}>+</button><button onClick={() => setZoom(z => Math.max(.5, z - .2))} aria-label={en ? 'Zoom out' : 'Afastar'}>−</button></div></div>
        </div>
        <div className="touch-controls" role="group" aria-label={en ? 'Walking controls' : 'Controles de caminhada'}>{[['↑','w','para frente'],['←','a','para a esquerda'],['↓','s','para trás'],['→','d','para a direita']].map(([label, key, direction]) => <button key={key} disabled={Boolean(skyLabTravel)} aria-label={en ? ({ w: 'Walk forward', a: 'Walk left', s: 'Walk backward', d: 'Walk right' }[key]) : `Caminhar ${direction}`} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setTouchMovement(keys.current, key, true); }} onPointerUp={() => setTouchMovement(keys.current, key, false)} onPointerCancel={() => setTouchMovement(keys.current, key, false)} onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setTouchMovement(keys.current, key, true); } }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') setTouchMovement(keys.current, key, false); }} onBlur={() => setTouchMovement(keys.current, key, false)} onLostPointerCapture={() => setTouchMovement(keys.current, key, false)}>{label}</button>)}<TouchInteract language={language} onInteract={() => { if (nearNpc >= 0) talk(nearNpc); else if (near >= 0) open(near); }} disabled={anyPanelOpen || selected !== null || Boolean(skyLabTravel) || Boolean(conversation) || (nearNpc < 0 && near < 0)} /></div>
        {inSkyLab ? <nav className="sky-lab-apps" aria-label={en ? 'FS Lab applications' : 'Aplicações do FS Lab'}>
          {LAB_APPS.map(app => <a key={app.site} href={labAppUrl(app)} target="_blank" rel="noreferrer">
            <span><strong>{app.name}</strong><small>{en ? app.en : app.pt}</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>)}
          <button type="button" onClick={() => open(LAB_RETURN_SITE)} disabled={Boolean(skyLabTravel) || anyPanelOpen}>
            {en ? 'Return to village' : 'Voltar à vila'}
          </button>
        </nav> : <>
        {missionComplete ? <div className="quest quest-complete"><div><small>{en ? 'JOURNEY COMPLETE' : 'JORNADA CONCLUÍDA'}</small><p>{en ? 'Thank you for visiting the village!' : 'Obrigado por conhecer a vila!'}</p><button className="restart-mission" onClick={restartMission}><RotateCcw size={15} /> {en ? 'Restart' : 'Recomeçar'}</button></div></div> : <div className="quest"><span className="quest-icon"><Footprints size={20} /></span><div><small>{en ? 'YOUR QUEST' : 'SUA MISSÃO'}</small><p>{en ? 'Discover the stories of this village' : 'Conhecer as histórias desta vila'}</p><div className="progress" role="progressbar" aria-label={en ? 'Destinations explored' : 'Destinos explorados'} aria-valuemin={0} aria-valuemax={4} aria-valuenow={visited.length}>{activePlaces.slice(0, 4).map((p, i) => <i key={p.name} className={visited.includes(i) ? 'done' : ''} />)}</div></div><strong>{visited.length}<span> / 4</span></strong></div>}
        <nav className="destinations" aria-label={en ? 'Village destinations' : 'Destinos da vila'}>{activePlaces.slice(0, 4).map((p, i) => <button key={p.name} aria-label={`${en ? 'Enter' : 'Entrar'}: ${p.section}`} onClick={() => open(i)}><span className="destination-icon">{p.icon}</span><span><small>0{i + 1} / {visited.includes(i) ? (en ? 'EXPLORED' : 'EXPLORADO') : p.name.split(' ')[0].toUpperCase()}</small><strong>{p.section}</strong></span><ArrowUpRight size={17} /></button>)}</nav>
        </>}
      </>}
      </div>
    </main>
    <p className="sr-only" role="status" aria-live="polite">{missionComplete ? (en ? 'Journey complete. You explored all four destinations. The Restart button is available.' : 'Jornada concluída. Você explorou os quatro destinos. O botão Recomeçar está disponível.') : (en ? `${visited.length} of 4 destinations explored.` : `${visited.length} de 4 destinos explorados.`)}</p>
    </div>
    {campaignMenuOpen && <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setCampaignMenuOpen(false); }}>
      <section className="modal campaign-menu" role="dialog" aria-modal="true" aria-labelledby="campaign-title" ref={campaignPanel} tabIndex={-1}>
        <div className="modal-header"><h2 id="campaign-title">{en ? 'Choose a destination' : 'Escolha um destino'}</h2>
          <button className="close" onClick={() => setCampaignMenuOpen(false)} aria-label={en ? 'Close' : 'Fechar'}><X /></button></div>
        <button onClick={() => travelCampaign('village')}>{en ? 'Return to village' : 'Voltar para a vila'}</button>
        <button disabled={!canTravelFromPortal(previousMap)} onClick={() => travelCampaign(previousMap)}>{en ? 'Previous map' : 'Voltar ao mapa anterior'}</button>
        <button disabled={!commandToCore && !canTravelFromPortal(nextMap)} onClick={() => travelCampaign(nextMap, null, { skipCoreUnlock: commandToCore })}>{nextCampaign ? (en ? 'Next campaign' : 'Avançar para a próxima campanha') : (en ? 'Next map' : 'Avançar ao próximo mapa')}</button>
        <button onClick={() => travelCampaign(campaignMap)}>{en ? 'Restart current map' : 'Reiniciar mapa atual'}</button>
      </section>
    </div>}
    {selected !== null && <VillageParchment panel={dialog} suspended={anyPanelOpen}
      closing={parchmentClosing} reduceMotion={reduceMotion} onClose={() => close()}
      onClosed={finishParchment} onControl={() => playParchment('button')}
      closeLabel={en ? 'Close section' : 'Fechar seção'}
      caption={<>0{selected + 1} · {activePlaces[selected].name}</>}
      controls={<>
        <button className="section-audio-button" onClick={() => setAudioPanelOpen(true)}>{en ? 'Audio settings' : 'Configurar áudio'}</button>
        <button className="section-audio-button" onClick={openAccessibility}>{en ? 'Accessibility' : 'Acessibilidade'}</button>
      </>}>
      <h2 id="dialog-title">{selected === 4 ? (en ? 'Choose a destination' : 'Escolha um destino') : activePlaces[selected].section}</h2>{selected === 4 ? <div className="portal-destinations"><p>{en ? 'Where would you like to go?' : 'Para onde você deseja ir?'}</p><details className="portal-campaign"><summary>{en ? 'Evil Dragon Campaign' : 'Campanha do Dragão Maligno'}</summary><div className="portal-campaign-maps"><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInLake(true); })}><PortalArtwork scene="lake" /><span className="portal-card-copy"><strong>1. {en ? 'Lake of Interfaces' : 'Lago das Interfaces'}</strong><span>{en ? 'Explore the lake by boat' : 'Explore o lago de barco'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInLake(true); setInRapids(true); })}><PortalArtwork scene="rapids" /><span className="portal-card-copy"><strong>2. {en ? 'Canyon Rapids' : 'Corredeiras do Desfiladeiro'}</strong><span>{en ? 'Steer through the canyon' : 'Desça o desfiladeiro de barco'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInRuins(true); })}><PortalArtwork scene="ruins" /><span className="portal-card-copy"><strong>3. {en ? 'Sunken Ruins Cove' : 'Enseada das Ruínas Submersas'}</strong><span>{en ? 'Explore the ancient cove' : 'Explore a enseada e suas ruínas'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInRuins(true); setTempleReached(true); setInTunnel(false); setInCave(false); setInChamber(false); setPassageFromVillage(false); setInPassage(true); })}><PortalArtwork scene="passage" /><span className="portal-card-copy"><strong>4. {en ? 'Ancient Passage' : 'Passagem Antiga'}</strong><span>{en ? 'Descend to the temple village' : 'Desça até a aldeia do templo'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInRuins(true); setTempleReached(true); setInTunnel(true); })}><PortalArtwork scene="temple" />
<span className="portal-card-copy"><strong>5. {en ? 'Ancient Temple Village' : 'Aldeia do Templo Antigo'}</strong><span>{en ? 'Explore the village and its sanctuaries' : 'Explore a aldeia e seus santuários'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInRuins(true); setTempleReached(true); setInTunnel(true); setReturnFromCave(true); setReturnFromChamber(false); setInCave(true); setInChamber(false); })}><PortalArtwork scene="cave" /><span className="portal-card-copy"><strong>6. {en?'The Elder’s Cave':'Caverna do Ancião'}</strong><span>{en?'Explore the dangerous caverns':'Explore as cavernas perigosas'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setInRuins(true); setTempleReached(true); setInTunnel(true); setReturnFromCave(true); setReturnFromChamber(false); setInCave(true); setInChamber(true); })}><PortalArtwork scene="chamber" /><span className="portal-card-copy"><strong>7. {en?'The Elder’s Chamber':'Câmara do Ancião'}</strong><span>{en?'Enter the dragon’s lair':'Entre no covil do dragão'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button></div></details><details className="portal-campaign"><summary>{en?'Cursed Castle Campaign':'Campanha do Castelo Amaldi\u00e7oado'}</summary><div className="portal-campaign-maps"><button type="button" onClick={() => close(() => {keys.current.clear();setNear(-1);setReturnFromCastleCourtyard(false);setInCursedCastle(true);setInCorridor(false);setInCastleCourtyard(false);})}><svg className="portal-card-image" viewBox="0 0 600 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="600" height="250" fill="#202d39"/><circle cx="468" cy="45" r="24" fill="#c9d2c9"/><path d="M0 155 80 98l78 50 94-82 76 74 98-69 91 67 83-50v162H0Z" fill="#3b4b48"/><path d="M0 205q120-28 240-6t180 0 180 0v51H0Z" fill="#515b50"/><path d="M170 196V91h35V76h20v15h20v-15h20v15h70V76h20v15h20V76h20v15h35v105Z" fill="#717579"/><path d="M143 196V80h22V66h18v14h18V66h18v130Zm238 0V80h22V66h18v14h18V66h18v130Z" fill="#565f64"/><path d="M259 196v-41a41 41 0 0 1 82 0v41Z" fill="#24262d"/><path d="M268 195v-40m14 40v-52m14 52v-57m14 57v-57m14 57v-52m10 52v-40M263 170h74" stroke="#88857d" strokeWidth="3"/><path d="M258 250 281 196h38l23 54Z" fill="#8b8473"/><path d="m216 181 6-14 6 14m144 0 6-14 6 14" fill="#eca25b"/></svg><span className="portal-card-copy"><strong>1. {en?'Castle Outskirts':'Arredores do Castelo'}</strong><span>{en?'Approach the cursed fortress':'Aproxime-se da fortaleza amaldi\u00e7oada'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => {keys.current.clear();setNear(-1);setReturnFromCastleCourtyard(true);setInCursedCastle(true);setInCorridor(true);setInCastleCourtyard(false);})}><PortalArtwork scene="corridor" /><span className="portal-card-copy"><strong>2. {en?'Hall of Infinity':'Corredor do Infinito'}</strong><span>{en?'Survive the looping corridor':'Sobreviva ao corredor sem fim'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button><button type="button" onClick={() => close(() => {keys.current.clear();setNear(-1);setInCursedCastle(true);setReturnFromCastleCourtyard(true);setInCorridor(false);setInCastleCourtyard(true);})}><svg className="portal-card-image" viewBox="0 0 600 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="600" height="250" fill="#596674"/><path d="M0 171 138 120h324l138 51v79H0Z" fill="#46565c"/><path d="M0 178V54l28 13V48l31 15v19l30 15V79l31 16v20l36 8v48Zm600 0V54l-28 13V48l-31 15v19l-30 15V79l-31 16v20l-36 8v48Z" fill="#37434e"/><path d="M156 171v-48h21v-13h27v13h26v-13h27v13h26v-13h27v13h26v-13h27v13h26v-13h27v13h28v48Z" fill="#485762"/><path d="M64 231h472M153 202h294M235 250l28-79m102 79-28-79" stroke="#66777e" strokeWidth="3"/><ellipse cx="345" cy="217" rx="67" ry="8" fill="#7b8e99"/><ellipse cx="196" cy="234" rx="35" ry="5" fill="#71838e"/><path d="M0 121q156 48 600-4v65q-300 31-600-4Z" fill="#a9b8bf" opacity=".28"/><path d="m74 22-14 30m84-8-14 30m88-54-14 30m84-2-14 30m97-60-14 30m86-7-14 30m86-56-14 30m90-10-14 30M125 140l-14 30m131-59-14 30m160-22-14 30m144-49-14 30" stroke="#b2c5d2" strokeWidth="2" opacity=".68"/></svg><span className="portal-card-copy"><strong>3. {en?'Castle Courtyard':'Pátio do Castelo'}</strong><span>{en?'Explore the courtyard in the rain and fog':'Explore o pátio sob chuva e neblina'}</span></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button type="button" onClick={() => close(() => {
        keys.current.clear();

        setNear(-1);
        setInCursedCastle(true);
        setReturnFromCastleCourtyard(true);
        setInThroneEntrance(true);
      })}>
        <PortalArtwork scene="guardian" />
        <span className="portal-card-copy">
          <strong>4. {en ? 'Arcane Guardian Chamber' : 'Câmara do Guardião Arcano'}</strong>
          <span>{en ? "Face the ancient seal in a game of wizard's chess" : 'Enfrente o selo antigo no xadrez de bruxo'}</span>
        </span>
        <ArrowUpRight size={20} aria-hidden="true" />
      </button><button type="button" onClick={() => close(() => {
        keys.current.clear(); setNear(-1); setInCursedCastle(true); setInRoyalArena(true);
      })}>
        <svg className="portal-card-image" viewBox="0 0 600 250" aria-hidden="true"><rect width="600" height="250" fill="#211d31"/>
          <path d="M0 250 160 146h280l160 104Z" fill="#48424b"/><path d="m216 250 60-104h48l60 104Z" fill="#582536"/>
          <path d="M240 161h120v-12H240zm12-12h96v-10h-96z" fill="#92704a"/>
          <path d="M268 139V80l10 8V44l22 17 22-17v44l10-8v59Z" fill="#a68a56"/>
          <path d="M281 129V67l19 13 19-13v62Z" fill="#562539"/><path d="m300 75 8 15-8 13-8-13Z" fill="#ac83db"/>
        </svg><span className="portal-card-copy"><strong>5. {en ? 'Evil Throne Room' : 'Sala do Trono Maligno'}</strong>
          <span>{en ? 'Face the Castle Lord' : 'Enfrente o Senhor do Castelo'}</span></span><ArrowUpRight size={20} aria-hidden="true" />
      </button></div></details>
      <details className="portal-campaign"><summary>{en ? 'Omega Protocol' : 'Protocolo Ômega'}</summary><div className="portal-campaign-maps">
        <button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setOmegaMap('omega-hangar'); })}>
          <svg className="portal-card-image" viewBox="0 0 600 250" aria-hidden="true"><rect width="600" height="250" fill="#0b1426"/><path d="M0 0l140 50v120L0 250m600-250L460 50v120l140 80" fill="#33475b"/><path d="M0 250l140-80h320l140 80" fill="#536479"/><path d="M160 170l90-53 65-53 70 80-88-18z" fill="#c4d5dd"/><path d="M270 106l43-33 18 25z" fill="#00bfff"/><path d="M32 55l66 23m402 0l66-23" stroke="#ff4848" strokeWidth="7"/></svg>
          <span className="portal-card-copy"><strong>1. {en ? 'Arrival Hangar' : 'Hangar de chegada'}</strong><span>{en ? 'Investigate the hangar control terminal' : 'Investigue o terminal de controle do hangar'}</span></span><ArrowUpRight size={20} aria-hidden="true"/>
        </button><button type="button" onClick={() => close(() => { keys.current.clear(); setNear(-1); setOmegaMap('omega-command'); })}>
          <svg className="portal-card-image" viewBox="0 0 600 250" aria-hidden="true"><rect width="600" height="250" fill="#0b1727"/><circle cx="180" cy="78" r="60" fill="#538ca8"/><path d="M0 168h600v82H0z" fill="#384e60"/><ellipse cx="305" cy="198" rx="90" ry="17" fill="#192c3c"/><path d="m305 68 45 42-45 47-45-47z m0 0v89m-45-47h90" fill="none" stroke="#6aeaf8" strokeWidth="4"/></svg>
          <span className="portal-card-copy"><strong>2. {en ? 'Command Center' : 'Centro de Comando'}</strong><span>{en ? 'Consult the station hologram' : 'Consulte o holograma da estação'}</span></span><ArrowUpRight size={20} aria-hidden="true"/>
        </button><button type="button" onClick={() => close(() => {
          keys.current.clear();
          commandArrival.current = null;

          setNear(-1);
          setNexusScore('decision');
          setOmegaMap('omega-core');
        })}>
          <PortalArtwork scene="nexus" />
          <span className="portal-card-copy"><strong>3. {en ? 'NEXUS Core' : 'Núcleo NEXUS'}</strong><span>{en ? 'Confront the station’s intelligence' : 'Enfrente a inteligência da estação'}</span></span><ArrowUpRight size={20} aria-hidden="true"/>
        </button></div></details></div> : <Content language={language} index={selected} narrationEnabled={sound && audioSettings.narration} />}</VillageParchment>}
    {accessibilityOpen && <AccessibilitySettings language={language} settings={accessibility} onChange={updateAccessibility} onClose={closeAccessibility} />}
    {audioPanelOpen && <AudioSettings language={language} settings={audioSettings} onChange={updateAudio} onClose={closeAudioPanel} notice={audioNotice} />}
    </>}
    <audio ref={bg} src={musicTrack} loop preload="none" />
  </div>;
}
