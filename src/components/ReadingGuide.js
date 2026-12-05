import { useRef, useState } from 'react';
import { ArrowDownRight, Send, X } from 'lucide-react';
import { answerQuestion } from './readingGuideAnswers';
import useModalFocus from './useModalFocus';
import './ReadingGuide.css';

export function Dragon({ pointing = false }) {
  return <svg viewBox="0 0 120 108" className="reading-dragon" aria-hidden="true" focusable="false"
    data-pointing={pointing}>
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
        <path d="M65 65c8 1 22-1 32-3 2 4 0 9-5 11-9 4-20 2-27-2Z" fill="#c1afff" />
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

export default function ReadingGuide({ language, places, onNavigate }) {
  const en = language === 'en-US';
  const [open, setOpen] = useState(false);
  const [launcherHidden, setLauncherHidden] = useState(false);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState(null);
  const panel = useRef(null);
  const title = en ? 'Nimbo, portfolio guide' : 'Nimbo, guia do portf\u00f3lio';
  const close = () => setOpen(false);
  useModalFocus(panel, close, open);

  const ask = value => {
    if (!value.trim()) return;
    setResponse(answerQuestion(value.trim(), en, response));
    setQuestion('');
  };
  const destination = (section, project) => project ? `reading-project-${project}` : `reading-section-${section}`;
  const go = (event, section, project) => {
    event.preventDefault();
    close();
    onNavigate(section, destination(section, project));
  };
  const prompts = en ? ['AI projects', 'Work experience', 'Education', 'Contact'] : ['Projetos com IA', 'Experiência profissional', 'Formação', 'Contato'];

  return <>
    {!launcherHidden && <div className="reading-guide-launcher">
      <button type="button" className="reading-guide-launch" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Dragon />
        <span>{en ? 'Ask Nimbo' : 'Fale com Nimbo'}</span>
      </button>
      <button type="button" className="reading-guide-dismiss" aria-label={en ? 'Hide Nimbo' : 'Ocultar Nimbo'}
        onClick={() => setLauncherHidden(true)}><X size={18} aria-hidden="true" /></button>
    </div>}
    {open && <div className="reading-guide-backdrop" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="reading-guide-panel" role="dialog" aria-modal="true" aria-labelledby="reading-guide-title" ref={panel} tabIndex={-1}>
        <div className="reading-guide-heading">
          <Dragon pointing={Boolean(response?.section)} />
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
          {response.choices && <div className="reading-guide-prompts">
            {response.choices.map(choice => <button type="button" key={choice} onClick={() => ask(choice)}>{choice}</button>)}
          </div>}
          <div className="reading-guide-answer-actions">
            {response.section && <a href={`#${destination(response.section, response.project)}`}
              onClick={event => go(event, response.section, response.project)}>
              {response.project ? (en ? 'View project' : 'Ver projeto') : places[response.section].section} <ArrowDownRight size={17} />
            </a>}
          </div>
          {response.projects && <ul className="reading-guide-projects">
            {response.projects.map(project => <li key={project.id}><a href={`#${destination(2, project.id)}`}
              onClick={event => go(event, 2, project.id)}>{project.titulo}</a></li>)}
          </ul>}
        </div>}
      </section>
    </div>}
  </>;
}
