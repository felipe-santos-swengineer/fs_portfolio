import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Send, Volume2, VolumeX, X } from 'lucide-react';
import { projetos } from '../content';
import english from '../content.en.json';
import useModalFocus from './useModalFocus';
import './ReadingGuide.css';

const topics = [
  { section: 1, terms: /sobre|trajetoria|quem|about|background|historia|story|inspira/,
    pt: 'Felipe Santos é engenheiro de software e desenvolvedor full-stack. Em Sobre mim, ele conta como começou a programar e o que inspira seu trabalho.',
    en: 'Felipe Santos is a software engineer and full-stack developer. In About me, he shares how he started programming and what inspires his work.' },
  { section: 7, terms: /experien|trabalh|carreira|funcap|totvs|career|work|employment/,
    pt: 'Felipe trabalhou com desenvolvimento front-end na Funcap e com desenvolvimento full-stack na TOTVS, no Núcleo de Soluções de Software da UFC e no Chronos-UFC.',
    en: 'Felipe worked in front-end development at Funcap and in full-stack development at TOTVS, the UFC Software Solutions Center, and Chronos-UFC.' },
  { section: 8, terms: /formacao|universidade|curso|estud|gradu|education|degree|studied|college/,
    pt: 'Felipe cursou Engenharia de Software na Universidade Federal do Ceará, no campus de Russas. Veja também os cursos na seção de formação.',
    en: 'Felipe studied Software Engineering at the Federal University of Ceará, on the Russas campus. The education section also lists his courses.' },
  { section: 6, terms: /tecnolog|tech|stack|linguage|framework|ferramentas|skills/,
    pt: 'Felipe trabalha com React e Next.js no front-end, Node.js e Laravel no back-end e bancos como PostgreSQL. A seção Tecnologias reúne as ferramentas por área.',
    en: 'Felipe works with React and Next.js on the front end, Node.js and Laravel on the back end, and databases such as PostgreSQL. The Technologies section groups his tools by area.' },
  { section: 3, terms: /contat|contact|whats|email|e-mail|linkedin|convers|contrat|hire/,
    pt: 'Você pode falar com Felipe pelo WhatsApp no painel inicial. Em Contato, você encontra e-mail, telefone, LinkedIn e Instagram.',
    en: 'You can reach Felipe on WhatsApp from the opening panel. Contact also lists his email, phone, LinkedIn, and Instagram.' },
];

const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const firstParagraph = text => text.split('\n\n')[0];

function answerQuestion(question, en) {
  const query = normalize(question);
  const language = en ? 'en' : 'pt';
  const projects = en ? projetos.map((project, index) => ({ ...project, ...english.projetos[index] })) : projetos;
  const named = projects.find(({ titulo }, index) => [titulo, projetos[index].titulo].some(title => query.includes(normalize(title))));
  if (named) return { text: firstParagraph(named.descricao), section: 2, project: named.id };

  if (/\b(ia|ai|ollama|inteligencia artificial|artificial intelligence)\b/.test(query)) {
    return {
      section: 2,
      projects: projects.filter(project => [6, 7, 10].includes(project.id)),
      text: en ? 'Nexo teaches AI concepts, Órbita helps support staff draft replies, and Chat IA Local connects a chat interface to Ollama.'
        : 'O Nexo ensina conceitos de IA, o Órbita ajuda atendentes a preparar respostas e o Chat IA Local conecta uma interface de chat ao Ollama.',
    };
  }

  const matches = projects.filter(project => normalize(project.tecnologias || '').split(/[,;]/).some(technology => {
    const name = technology.trim();
    return name.length > 2 && query.includes(name);
  }));
  if (matches.length) return {
    section: 2, projects: matches.slice(0, 5),
    text: en ? 'These projects use the technology you mentioned.' : 'Estes projetos usam a tecnologia que você mencionou.',
  };

  const topic = topics.find(item => item.terms.test(query));
  if (topic) return { text: topic[language], section: topic.section };

  if (/projet|project|portfolio|demonstr|aplicac|apps/.test(query)) return {
    section: 2, projects: projects.slice(0, 3),
    text: en ? 'Start with these projects, or open the full project list.' : 'Você pode começar por estes projetos ou abrir a lista completa.',
  };

  return {
    text: en ? 'I couldn’t match that question to the portfolio. Try a project name, a technology, work experience, education, or contact.'
      : 'Não encontrei essa resposta no portfólio. Tente o nome de um projeto, uma tecnologia ou pergunte sobre experiência, formação ou contato.',
  };
}

export function Dragon({ speaking = false, pointing = false }) {
  return <svg viewBox="0 0 120 108" className="reading-dragon" aria-hidden="true" focusable="false"
    data-speaking={speaking} data-pointing={pointing}>
    <ellipse cx="60" cy="98" rx="38" ry="6" fill="#080b19" opacity=".72" />
    <g className="reading-dragon-body" stroke="#141932" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M50 85C32 90 15 78 18 62c-8 5-10 16-4 24 8 11 29 12 41 8" fill="#665bd0" />
      <g className="reading-dragon-wing">
        <path d="M51 71 25 42l4 18-13-2 13 16 21 9Z" fill="#8b76f4" />
        <path d="m29 60 18 17m-22-35 25 39" fill="none" stroke="#5550a8" />
      </g>
      <path d="M54 61c-13 5-19 19-14 31 4 10 29 11 39 2 9-8 3-24-9-31Z" fill="#775fdf" />
      <path d="M63 71c-10 8-11 20-4 24 7 4 18 2 21-5 3-7-5-18-11-19Z" fill="#b9a9ff" />
      <path d="M47 91c-9 0-12 7-6 9h13m16-8c10-3 17 3 12 7H69" fill="#8d78ee" />
      <g className="reading-dragon-arm">
        <path d="M72 73c8 3 15 9 23 7l11-5c3-1 5 3 2 5l-7 5 6-1c2 0 3 3 0 4l-12 4c-9 2-19-3-26-9Z" fill="#9a82ff" />
      </g>
      <g className="reading-dragon-head">
        <path d="M52 33c-2-8-8-12-12-14l3 20m24-10c3-8 9-12 14-13l-4 22" fill="#f4c978" />
        <path d="m46 42-16-6 7 16 11 2m32-11 15-9-5 17-8 3" fill="#a992ff" />
        <path d="M42 52c0-15 12-24 27-22 13 1 22 12 22 23 12 4 13 16 4 20-9 5-33 4-44-4-6-4-9-10-9-17Z" fill="#8d74ef" />
        <path className="reading-dragon-jaw" d="M65 65c8 1 22-1 32-3 2 4 0 9-5 11-9 4-20 2-27-2Z" fill="#c1afff" />
        <ellipse className="reading-dragon-mouth" cx="87" cy="65" rx="9" ry="3.8" fill="#352949" stroke="none" />
        <path d="M76 64c7 1 13 0 18-2" stroke="#383060" strokeLinecap="round" />
        <g className="reading-dragon-eyes" stroke="none" fill="#fff3c4">
          <ellipse cx="59" cy="50" rx="5.7" ry="7" /><ellipse cx="80" cy="48" rx="5.5" ry="6.7" />
          <ellipse cx="61" cy="50" rx="2.2" ry="4.1" fill="#21213e" />
          <ellipse cx="82" cy="48" rx="2.1" ry="3.9" fill="#21213e" />
        </g>
        <circle cx="93" cy="56" r="1.6" fill="#473a79" stroke="none" />
      </g>
    </g>
  </svg>;
}

export default function ReadingGuide({ language, places, voiceEnabled, musicRef, onNavigate }) {
  const en = language === 'en-US';
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState(null);
  const [voiceState, setVoiceState] = useState('idle');
  const panel = useRef(null);
  const utterance = useRef(null);
  const restoreMusic = useRef(null);
  const voiceAvailable = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
  const title = en ? 'Nimbo, portfolio guide' : 'Nimbo, guia do portfólio';

  const stop = useCallback(() => {
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
    restoreMusic.current?.();
    restoreMusic.current = null;
  }, []);
  const stopVoice = useCallback(() => { stop(); setVoiceState('idle'); }, [stop]);
  const close = () => { stopVoice(); setOpen(false); };
  useModalFocus(panel, close, open);

  useEffect(() => {
    if (!voiceEnabled) { stop(); setVoiceState('idle'); }
    const onPlay = event => { if (event.target.hasAttribute?.('data-narration')) stopVoice(); };
    const onVisibility = () => { if (document.hidden) stopVoice(); };
    document.addEventListener('play', onPlay, true);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('play', onPlay, true);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [voiceEnabled, stop, stopVoice]);

  const speak = () => {
    if (voiceState === 'playing' || voiceState === 'pending') { stopVoice(); return; }
    if (!voiceEnabled || !voiceAvailable || !response) return;
    document.querySelectorAll('audio[data-narration]').forEach(audio => { if (!audio.paused) audio.pause(); });
    const message = new window.SpeechSynthesisUtterance(response.text);
    message.lang = language;
    const localVoice = window.speechSynthesis.getVoices().find(voice => voice.localService && voice.lang === language);
    if (localVoice) message.voice = localVoice;
    message.rate = .91;
    message.pitch = 1.1;
    utterance.current = message;
    const finish = state => {
      if (utterance.current !== message) return;
      utterance.current = null;
      stop();
      setVoiceState(state);
    };
    message.onstart = () => {
      if (utterance.current !== message) return;
      const music = musicRef.current;
      if (music) {
        const volume = music.volume;
        music.volume = volume * .4;
        restoreMusic.current = () => { music.volume = volume; };
      }
      setVoiceState('playing');
    };
    message.onend = () => finish('idle');
    message.onerror = () => finish('error');
    setVoiceState('pending');
    try { window.speechSynthesis.speak(message); } catch { finish('error'); }
  };

  const ask = value => {
    if (!value.trim()) return;
    stopVoice();
    setResponse(answerQuestion(value.trim(), en));
    setQuestion('');
  };
  const destination = (section, project) => project ? `reading-project-${project}` : `reading-section-${section}`;
  const go = (event, section, project) => {
    event.preventDefault();
    close();
    onNavigate(section, destination(section, project));
  };
  const prompts = en ? ['AI projects', 'Work experience', 'Education', 'Contact'] : ['Projetos com IA', 'Experiência profissional', 'Formação', 'Contato'];
  const speaking = voiceState === 'playing';
  const busy = speaking || voiceState === 'pending';

  return <>
    <button type="button" className="reading-guide-launcher" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <Dragon />
      <span>{en ? 'Ask Nimbo' : 'Fale com Nimbo'}</span>
    </button>
    {open && <div className="reading-guide-backdrop" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="reading-guide-panel" role="dialog" aria-modal="true" aria-labelledby="reading-guide-title" ref={panel} tabIndex={-1}>
        <div className="reading-guide-heading">
          <Dragon speaking={speaking} pointing={Boolean(response?.section)} />
          <h2 id="reading-guide-title">{title}</h2>
          <button type="button" className="reading-guide-icon" aria-label={en ? 'Close guide' : 'Fechar guia'} onClick={close}><X size={19} /></button>
        </div>
        <p>{en ? 'Ask about Felipe’s projects, experience, education, or how to get in touch.' : 'Pergunte sobre os projetos, a experiência ou a formação de Felipe, ou descubra como entrar em contato.'}</p>
        <div className="reading-guide-prompts">
          {prompts.map(prompt => <button type="button" key={prompt} onClick={() => ask(prompt)}>{prompt}</button>)}
        </div>
        <form className="reading-guide-form" onSubmit={event => { event.preventDefault(); ask(question); }}>
          <input aria-label={en ? 'Question about the portfolio' : 'Pergunta sobre o portfólio'} value={question}
            onChange={event => setQuestion(event.target.value)} maxLength={240} placeholder={en ? 'Type your question' : 'Digite sua pergunta'} />
          <button className="reading-guide-icon" type="submit" disabled={!question.trim()} aria-label={en ? 'Send question' : 'Enviar pergunta'}><Send size={18} /></button>
        </form>
        {response && <div className="reading-guide-answer">
          <p role="status">{response.text}</p>
          <div className="reading-guide-answer-actions">
            {response.section && <a href={`#${destination(response.section, response.project)}`}
              onClick={event => go(event, response.section, response.project)}>
              {response.project ? (en ? 'View project' : 'Ver projeto') : places[response.section].section} <ArrowDownRight size={17} />
            </a>}
            {voiceAvailable && voiceEnabled && <button type="button" onClick={speak}>
              {busy ? <VolumeX size={17} /> : <Volume2 size={17} />}
              {busy ? (en ? 'Stop voice' : 'Parar voz') : (en ? 'Listen' : 'Ouvir')}
            </button>}
          </div>
          {response.projects && <ul className="reading-guide-projects">
            {response.projects.map(project => <li key={project.id}><a href={`#${destination(2, project.id)}`}
              onClick={event => go(event, 2, project.id)}>{project.titulo}</a></li>)}
          </ul>}
          {voiceState === 'error' && <p role="status">{en ? 'Voice playback is unavailable in this browser.' : 'A reprodução de voz está indisponível neste navegador.'}</p>}
        </div>}
      </section>
    </div>}
  </>;
}
