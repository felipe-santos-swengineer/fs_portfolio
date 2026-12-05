import { projetos, textos } from '../content';
import english from '../content.en.json';

const topics = [
  { section: 1, terms: /sobre mim|sobre (o )?felipe|trajetoria|quem (e|eh)|who is|about me|background|historia|story|inspira/,
    pt: 'Felipe Santos é engenheiro de software e desenvolvedor full-stack. Em Sobre mim, ele conta como começou a programar e o que inspira seu trabalho.',
    en: 'Felipe Santos is a software engineer and full-stack developer. In About me, he shares how he started programming and what inspires his work.' },
  { section: 7, terms: /experien|trabalh|carreira|funcap|totvs|career|work|employment/,
    pt: 'Felipe trabalhou com desenvolvimento front-end na Funcap e com desenvolvimento full-stack na TOTVS, no Núcleo de Soluções de Software da UFC e no Chronos-UFC.',
    en: 'Felipe worked in front-end development at Funcap and in full-stack development at TOTVS, the UFC Software Solutions Center, and Chronos-UFC.' },
  { section: 8, terms: /formacao|universidade|curso|estud|gradu|education|degree|studied|college|faculdade|certific|bootcamp|diploma/,
    pt: 'Felipe cursou Engenharia de Software na Universidade Federal do Ceará, no campus de Russas. Veja também os cursos na seção de formação.',
    en: 'Felipe studied Software Engineering at the Federal University of Ceará, on the Russas campus. The education section also lists his courses.' },
  { section: 6, terms: /tecnolog|tech|stack|linguage|framework|ferramentas|skills/,
    pt: 'Felipe trabalha com React e Next.js no front-end, Node.js e Laravel no back-end e bancos como PostgreSQL. A seção Tecnologias reúne as ferramentas por área.',
    en: 'Felipe works with React and Next.js on the front end, Node.js and Laravel on the back end, and databases such as PostgreSQL. The Technologies section groups his tools by area.' },
  { section: 3, terms: /contat|contact|whats|email|e mail|linkedin|convers|contrat|hire|telefone|phone|instagram/,
    pt: 'Você pode falar com Felipe pelo WhatsApp no painel inicial. Em Contato, você encontra e-mail, telefone, LinkedIn e Instagram.',
    en: 'You can reach Felipe on WhatsApp from the opening panel. Contact also lists his email, phone, LinkedIn, and Instagram.' },
];

const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();
const contains = (query, phrase) => ` ${query} `.includes(` ${phrase} `);
const genericWords = new Set('como qual quais sobre quero saber projeto projetos sistema sistemas aplicativo aplicacao plataforma portfolio felipe pode posso fazer funciona quando onde existe project projects which what about where works work application applications could would there felipe'.split(' '));

const projectAliases = {
  2: ['vitrine funcap', 'funcap showcase'],
  4: ['chronos'],
  5: ['click down'],
  6: ['orbita'],
  8: ['tela livre', 'screen sharing', 'compartilhamento de tela'],
  9: ['freelancer vitrine'],
  10: ['chat ia', 'local ai chat'],
  11: ['montenegro'],
  12: ['oficinexo'],
  3: ['tetris'],
};

const careerAliases = [
  ['funcap'],
  ['totvs', 'protheus', 'advpl'],
  ['chronos'],
  ['darwin', 'nucleo de solucoes', 'software solutions center', 'n2s'],
];

const technologies = {
  'PostgreSQL': ['postgres', 'postgre'],
  'React': ['reactjs', 'react js'],
  'Next.js': ['next', 'nextjs'],
  'Node.js': ['node', 'nodejs'],
  'Three.js': ['threejs'],
  'JavaScript': [],
  'TypeScript': ['ts'],
  'Tailwind CSS': ['tailwind'],
  'C++': ['cpp'],
  'Laravel': [], 'PHP': [], 'Express': [], 'Astro': [], 'WebRTC': [], 'Supabase': [],
  'SQLite': [], 'Ollama': [], 'FastAPI': [], 'Vite': [], 'SFML': [], 'Canvas': [],
};

function nearMatch(word, name) {
  if (name.length < 5 || name.includes(' ') || Math.abs(word.length - name.length) > 1) return false;
  const [shorter, longer] = word.length <= name.length ? [word, name] : [name, word];
  const mismatch = [...shorter].findIndex((letter, i) => letter !== longer[i]);
  if (mismatch < 0) return true;
  if (shorter.length !== longer.length) return shorter.slice(mismatch) === longer.slice(mismatch + 1);
  return shorter.slice(mismatch + 1) === longer.slice(mismatch + 1)
    || (shorter[mismatch] === longer[mismatch + 1] && shorter[mismatch + 1] === longer[mismatch]
      && shorter.slice(mismatch + 2) === longer.slice(mismatch + 2));
}

export function answerQuestion(question, en, previous) {
  const query = normalize(question);
  const words = query.split(' ');
  const projects = en ? projetos.map((project, i) => ({ ...project, ...english.projetos[i] })) : projetos;
  const aliases = project => [normalize(project.titulo), normalize(projetos.find(item => item.id === project.id).titulo), ...(projectAliases[project.id] || [])];
  const named = projects
    .flatMap(project => aliases(project).filter(alias => contains(query, alias)).map(alias => ({ project, length: alias.length })))
    .sort((a, b) => b.length - a.length)[0]?.project;
  const techQuestion = /\b(stack|tecnologias?|ferramentas?|linguagens?|technolog\w*|tools?|frameworks?|built with|feito com|feita com)\b/.test(query);
  const careerQuestion = /\b(trabalh\w*|estagi\w*|experien\w*|empresa|emprego|work\w*|employment|intern\w*|career)\b/.test(query);
  const careerIndex = careerAliases.findIndex(list => list.some(alias => contains(query, alias)));
  const careerEntry = index => {
    const entry = (en ? english.textos : textos)[4].split('\n\n')[index];
    const [heading, detail] = entry.split('\n');
    return { text: `${heading}. ${detail}`, section: 7, career: index };
  };

  if (query === 'funcap') return {
    text: en ? 'Do you mean the work at Funcap or one of its projects?' : 'Você quer saber sobre o trabalho na Funcap ou sobre um dos projetos?',
    choices: en ? ['Work at Funcap', 'Funcap Showcase', 'Plataforma Montenegro'] : ['Trabalho na Funcap', 'Vitrine Funcap', 'Plataforma Montenegro'],
  };
  if (careerIndex >= 0 && (careerQuestion || !named)) return careerEntry(careerIndex);

  const topic = topics.find(item => item.terms.test(query));
  const followUp = /^(e\b|and\b|como funciona|how does it|qual (a|o)\b|quais\b|what\b|which\b)/.test(query)
    && (!topic || (techQuestion && topic.section === 6))
    && !/\b(projetos|projects)\b/.test(query);
  const fuzzy = !named && projects.filter(project => aliases(project).some(alias => words.some(word => nearMatch(word, alias))));
  const technology = Object.entries(technologies).find(([name, synonyms]) => [normalize(name), ...synonyms].some(alias => contains(query, alias)));
  const project = named || (!technology && fuzzy?.length === 1 ? fuzzy[0] : undefined)
    || (followUp && !technology && projects.find(item => item.id === previous?.project));
  if (project) {
    const detail = /\b(desafio|objetivo|problema|challenge|goal|purpose)\b/.test(query) ? project.desafio : project.descricao;
    return {
      text: techQuestion && project.tecnologias ? `${project.titulo} · ${project.tecnologias}.` : detail || project.descricao,
      section: 2, project: project.id,
    };
  }
  if (followUp && previous?.career !== undefined && techQuestion && !technology) return careerEntry(previous.career);

  if (/\b(ia|ai|inteligencia artificial|artificial intelligence)\b/.test(query)) return {
    section: 2,
    projects: projects.filter(item => [6, 7, 10].includes(item.id)),
    text: en ? 'Nexo teaches AI concepts, Órbita helps support staff draft replies, and Chat IA Local connects a chat interface to Ollama.'
      : 'O Nexo ensina conceitos de IA, o Órbita ajuda atendentes a preparar respostas e o Chat IA Local conecta uma interface de chat ao Ollama.',
  };
  if (technology) {
    const [name] = technology;
    const matches = projects.filter(item => contains(normalize(item.tecnologias || ''), normalize(name)));
    if (matches.length) return {
      section: 2, projects: matches,
      text: en ? `${name} appears in: ${matches.map(item => item.titulo).join(', ')}.`
        : `${name} aparece em: ${matches.map(item => item.titulo).join(', ')}.`,
    };
  }

  const keywords = [...new Set(words.filter(word => word.length >= 4 && !genericWords.has(word)))];
  const related = projects.map(item => {
    const content = normalize([item.contexto, item.desafio, item.descricao].join(' '));
    return { item, score: keywords.filter(word => contains(content, word)).length };
  }).filter(match => match.score >= 2).sort((a, b) => b.score - a.score);
  if (related.length && related[0].score !== related[1]?.score) {
    const { item } = related[0];
    return { text: item.descricao, section: 2, project: item.id };
  }
  if (topic) return { text: topic[en ? 'en' : 'pt'], section: topic.section };
  if (/projet|project|portfolio|demonstr|aplicac|apps/.test(query)) return {
    section: 2, projects: projects.slice(0, 3),
    text: en ? 'Start with these projects, or open the full project list.' : 'Você pode começar por estes projetos ou abrir a lista completa.',
  };
  return {
    text: en ? 'I couldn’t find that in the portfolio. Try one of these questions.' : 'Não encontrei essa informação no portfólio. Experimente uma destas perguntas.',
    choices: en ? ['Which projects use React?', 'Work at TOTVS', 'How does Nexo work?'] : ['Quais projetos usam React?', 'Trabalho na TOTVS', 'Como funciona o Nexo?'],
  };
}
