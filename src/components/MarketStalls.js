import { useState } from 'react';

const stalls = {
  technologies: {
    title: 'Ferramentas da jornada', intro: 'Escolha uma área para conhecer as tecnologias do currículo.',
    options: [
      ['Front-end', 'React, Next.js, JavaScript (ES6+), TypeScript, Redux, HTML5, CSS3, Sass, Bootstrap e Tailwind CSS.'],
      ['Back-end e APIs', 'Node.js, Laravel, Java Web e AdvPL. Implementação e integração de APIs REST em aplicações web e no ERP Protheus.'],
      ['Dados', 'Modelagem, criação e manutenção de bancos PostgreSQL. Experiência também com MySQL, MongoDB e Firebase.'],
      ['Qualidade e ferramentas', 'Jest e Playwright para testes, Git e GitHub para versionamento, Linux e VS Code no ambiente de desenvolvimento e Scrum na organização do trabalho.'],
      ['Python, IA generativa e agentes', 'IA aplicada com modelos de linguagem (LLMs), engenharia de prompts, RAG, fine-tuning e MCP (Model Context Protocol). Integração de APIs de IA e aplicações multimodais com texto, imagem e áudio. RAG com dados externos e Pinecone, modelos locais com Ollama e LM Studio, e automação com n8n, LangChain e LangGraph. Prototipagem em Python com Gradio e Streamlit e processamento de texto e imagem, incluindo OCR. Ferramentas de desenvolvimento com IA: Codex, Google Antigravity, GitHub Copilot e OpenCode.'],
    ],
  },
  experience: {
    title: 'Jornada profissional', intro: 'Escolha uma experiência para conhecer o trabalho realizado.',
    options: [
      ['FUNCAP', 'Desenvolvedor front-end (bolsista graduado), de 08/2021 a 04/2026. Desenvolvimento e manutenção de duas plataformas da Funcap. Na Vitrine Funcap, criação de interfaces para divulgar projetos e dados de ciência, tecnologia e inovação. A primeira versão utilizava React e uma API em Node.js com Express, com evolução posterior em PHP e Laravel. Na Plataforma Montenegro, desenvolvimento do portal de consulta a editais, prazos e resultados de fomento com Next.js, React, TypeScript e Laravel. Criação e manutenção de bancos PostgreSQL, suporte e disponibilização das aplicações em rede, além do uso de IA generativa no desenvolvimento de software e na automação de processos.'],
      ['TOTVS', 'Estágio em desenvolvimento full-stack, de 06/2022 a 05/2023. Implementação e manutenção de funcionalidades em módulos do ERP TOTVS Protheus com AdvPL. Alinhamento de requisitos diretamente com clientes e treinamento de novas equipes no uso do ERP e nos fundamentos do desenvolvimento em Protheus. Criação de aplicações web e APIs REST com JavaScript, Node.js e React para integrar o ERP aos processos de cada cliente.'],
      ['Chronos-UFC', 'Desenvolvedor full-stack (bolsista de graduação), de 04/2021 a 01/2022. Desenvolvimento de um sistema de gestão de atividades complementares da Universidade Federal do Ceará com React, Node.js e PostgreSQL. O sistema permite o registro de atividades, o envio de comprovantes e o acompanhamento das avaliações e das horas validadas.'],
      ['Núcleo de Soluções de Software — UFC', 'Estágio em desenvolvimento web, de 05/2021 a 09/2021. Análise de requisitos e manutenção do DARWIN, sistema que apoia a seleção de bolsistas para programas como PIBI, PAIP e PID no campus de Russas. Desenvolvimento web com Java e HTML5 em uma equipe que adotava Scrum.'],
    ],
  },
  education: {
    title: 'Formação e aprendizado', intro: 'Escolha uma etapa para conhecer a formação e os cursos.',
    options: [
      ['Engenharia de Software', 'Bacharelado na Universidade Federal do Ceará, campus de Russas (2018 a 2023). A formação abrange fundamentos de programação, estruturas de dados e o ciclo de desenvolvimento de software, desde a análise de requisitos e o desenho da arquitetura até implementação, testes, manutenção e gestão de projetos.'],
      ['Administração', 'Curso técnico na EEEP Leopoldina Gonçalves Quezado (2015 a 2017). Estuda como as organizações planejam e executam suas rotinas, com fundamentos de gestão de pessoas, finanças, logística, marketing e organização de processos administrativos.'],
      ['Formação Engenheiro de IA Generativa 2026: IA na Prática', 'Em andamento. Formação prática em modelos de linguagem, aplicações multimodais, RAG, agentes e automação com IA.'],
      ['Impulso FullStack Developer', 'Bootcamp da DIO e da Impulso com desafios de código e projetos práticos. Estuda JavaScript e React no front-end, PostgreSQL para trabalhar com dados relacionais, e Ruby e Ruby on Rails no back-end. Também inclui testes de interfaces com Jest, React Testing Library e Cypress.'],
    ],
  },
};

const englishStalls = {
  technologies: { title: 'Tools of the journey', intro: 'Choose an area to explore the technologies in my resume.', options: [
    ['Front-end', 'React, Next.js, JavaScript (ES6+), TypeScript, Redux, HTML5, CSS3, Sass, Bootstrap and Tailwind CSS.'],
    ['Back-end and APIs', 'Node.js, Laravel, Java web development and AdvPL. Built and integrated REST APIs for web applications and the Protheus ERP.'],
    ['Data', 'PostgreSQL database modeling, creation and maintenance. Also experienced with MySQL, MongoDB and Firebase.'],
    ['Quality and tools', 'Jest and Playwright for testing, Git and GitHub for version control, Linux and VS Code for development, and Scrum for organizing team work.'],
    ['Python, generative AI and agents', 'Applied AI with large language models (LLMs), prompt engineering, RAG, fine-tuning and MCP (Model Context Protocol). AI API integration and multimodal applications for text, images and audio. RAG with external data and Pinecone, local models with Ollama and LM Studio, and automation with n8n, LangChain and LangGraph. Python prototyping with Gradio and Streamlit, and text and image processing, including OCR. AI development tools: Codex, Google Antigravity, GitHub Copilot and OpenCode.'],
  ] },
  experience: { title: 'Professional journey', intro: 'Choose a role to learn about my work.', options: [
    ['FUNCAP', 'Front-end developer (graduate fellow), 08/2021 to 04/2026. Development and maintenance of two Funcap platforms. Front-end development for Vitrine Funcap, which showcases science, technology and innovation projects and data. The first version used React and a Node.js API built with Express, followed by further development in PHP and Laravel. Development of Plataforma Montenegro, a portal for finding funding calls, deadlines and results, using Next.js, React, TypeScript and Laravel. Work also included creating and maintaining PostgreSQL databases, supporting and deploying applications, and using generative AI for software development and process automation.'],
    ['TOTVS', 'Full-stack development intern, 06/2022 to 05/2023. Implementation and maintenance of features across TOTVS Protheus ERP modules using AdvPL. Direct collaboration with clients to clarify requirements and training for new client teams on using the ERP and the basics of Protheus development. Development of web applications and REST APIs with JavaScript, Node.js and React to integrate the ERP with client workflows.'],
    ['Chronos-UFC', 'Full-stack developer (undergraduate fellow), 04/2021 to 01/2022. Development of a system for managing extracurricular activity credits at the Federal University of Ceará using React, Node.js and PostgreSQL. The system allows students to log activities, upload supporting documents, track reviews and check their approved hours.'],
    ['Software Solutions Center — UFC', 'Web development intern, 05/2021 to 09/2021. Requirements analysis and maintenance of DARWIN, a system that supports scholarship selection for programs such as PIBI, PAIP and PID at the Russas campus. Web development with Java and HTML5 on a Scrum team.'],
  ] },
  education: { title: 'Education and learning', intro: 'Choose a topic to learn about my education and courses.', options: [
    ['Software Engineering', 'Bachelor’s degree at the Federal University of Ceará, Russas campus (2018 to 2023). The program covers programming fundamentals, data structures and the software development lifecycle, from requirements and architecture through implementation, testing, maintenance and project management.'],
    ['Business Administration', 'Technical qualification at EEEP Leopoldina Gonçalves Quezado (2015 to 2017). The program explores how organizations plan and carry out their day-to-day operations, covering people management, finance, logistics, marketing and administrative processes.'],
    ['Generative AI Engineer Training 2026: AI in Practice', 'In progress. Hands-on training in language models, multimodal applications, RAG, agents and AI automation.'],
    ['Impulso FullStack Developer', 'Bootcamp by DIO and Impulso with coding challenges and practical projects. It covers JavaScript and React for front-end development, PostgreSQL for relational data, and Ruby and Ruby on Rails for back-end development. It also includes interface testing with Jest, React Testing Library and Cypress.'],
  ] },
};

export function getMarketStall(type, language) {
  return (language === 'en-US' ? englishStalls : stalls)[type];
}

export function MarketStall({ type, language = 'pt-BR' }) {
  const stall = getMarketStall(type, language);
  const [selected, setSelected] = useState(null);
  return <section className="story market-content">
    <h3>{stall.title}</h3><p>{stall.intro}</p>
    <div className="market-options" role="group" aria-label={stall.title}>
      {stall.options.map(([name, detail]) => <button key={name} type="button" aria-pressed={selected?.[0] === name} onClick={() => setSelected([name, detail])}>{name}</button>)}
    </div>
    <div className="market-result" role="status">{selected ? <><strong>{selected[0]}</strong><p>{selected[1]}</p></> : <p>{language === 'en-US' ? 'Select an option to learn more.' : 'Selecione uma opção para descobrir mais.'}</p>}</div>
  </section>;
}
