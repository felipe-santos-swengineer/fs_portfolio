import { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Volume2, VolumeX } from 'lucide-react';
import './PortfolioOpening.css';

export function loadPortfolioLanguage() {
  try { return localStorage.getItem('village-language') === 'en-US' ? 'en-US' : 'pt-BR'; }
  catch { return 'pt-BR'; }
}

export default function PortfolioOpening({ en, setup = false, overlay = false, journeyReady = false, failed = false, reduceMotion = false, onEnter, children }) {
  const [readingChoice, setReadingChoice] = useState(true);
  const [soundChoice, setSoundChoice] = useState(false);

  const titleId = setup ? 'opening-setup-title' : 'opening-title';
  return <main className={['portfolio-opening', overlay && 'portfolio-opening-overlay', reduceMotion && 'reduce-motion'].filter(Boolean).join(' ')} aria-labelledby={titleId}>
    <div className="opening-panel">
      {setup ? <>
        <div className="opening-portal" aria-hidden="true"><Compass size={33} strokeWidth={1.25} /></div>
        <h1 id={titleId}>Felipe Santos</h1>
        <form onSubmit={event => { event.preventDefault(); onEnter(readingChoice, soundChoice); }}>
          {children}
          <fieldset aria-describedby="opening-hardware">
            <legend>{en ? 'How do you want to explore?' : 'Como você quer explorar?'}</legend>
            <p id="opening-hardware">{en
              ? '3D performance depends on your device’s processor and graphics hardware. Reading mode is lighter and works without 3D rendering.'
              : 'A fluidez do 3D depende do processador e da placa de vídeo do seu dispositivo. O modo leitura é mais leve e dispensa a renderização 3D.'}</p>
            <div className="opening-options">
              <label><input type="radio" name="opening-mode" checked={readingChoice} onChange={() => setReadingChoice(true)} /><BookOpen size={18} aria-hidden="true" />{en ? '2D reading' : 'Leitura 2D'}</label>
              <label><input type="radio" name="opening-mode" checked={!readingChoice} onChange={() => setReadingChoice(false)} /><Compass size={18} aria-hidden="true" />{en ? '3D village' : 'Vila 3D'}</label>
            </div>
          </fieldset>
          <fieldset>
            <legend>{en ? 'Startup audio' : 'Som ao entrar'}</legend>
            <div className="opening-options">
              <label><input type="radio" name="opening-sound" checked={!soundChoice} onChange={() => setSoundChoice(false)} /><VolumeX size={18} aria-hidden="true" />{en ? 'Muted' : 'Sem som'}</label>
              <label><input type="radio" name="opening-sound" checked={soundChoice} onChange={() => setSoundChoice(true)} /><Volume2 size={18} aria-hidden="true" />{en ? 'Sound on' : 'Com som'}</label>
            </div>
          </fieldset>
          <p>{en ? 'You can change both options in the portfolio menu.' : 'Você pode mudar as duas opções no menu do portfólio.'}</p>
          <button className="opening-enter" type="submit">{en ? 'Enter portfolio' : 'Entrar no portfólio'}<ArrowRight size={18} aria-hidden="true" /></button>
        </form>
      </> : <div className="opening-loading" role="status">
        <h1 id={titleId}>{failed
          ? (en ? 'Could not open the portfolio' : 'Não foi possível abrir o portfólio')
          : (en ? 'Starting the journey...' : 'Iniciando jornada...')}</h1>
        <div className="opening-journey" data-ready={journeyReady} aria-hidden="true">
          <div className="opening-castle"><div className="opening-castle-door" /></div>
          <div className="opening-archer">
            <span className="opening-archer-cloak" />
            <span className="opening-archer-body" />
            <span className="opening-archer-head" />
            <span className="opening-archer-hood" />
            <span className="opening-archer-leg" />
            <span className="opening-archer-leg" />
            <span className="opening-archer-bow" />
          </div>
        </div>
        {failed && <button type="button" className="opening-enter opening-retry" onClick={() => window.location.reload()}>
          {en ? 'Try again' : 'Tentar novamente'}
        </button>}
      </div>}
    </div>
  </main>;
}
