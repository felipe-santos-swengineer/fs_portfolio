import { answerQuestion } from './readingGuideAnswers';

test('responde sobre a atuação em empresas em português e inglês', () => {
  expect(answerQuestion('O que o Felipe fazia na TOTVS?', false).text).toContain('AdvPL');
  expect(answerQuestion('What did Felipe do at Funcap?', true).text).toContain('Plataforma Montenegro');
});

test('reconhece erros leves e mantém o projeto em perguntas de seguimento', () => {
  const answer = answerQuestion('Como funciona o Ofcinexo?', false);
  expect(answer.project).toBe(12);
  expect(answerQuestion('E quais tecnologias usa?', false, answer).text).toContain('Astro, TypeScript');
  expect(answerQuestion('E como entro em contato?', false, answer).section).toBe(3);
});

test('encontra projetos pela tecnologia e oferece opções para uma pergunta ambígua', () => {
  const answer = answerQuestion('Quais projetos usam Postgres?', false);
  expect(answer.projects.map(project => project.id)).toEqual(expect.arrayContaining([1, 4]));
  expect(answerQuestion('Funcap', false).choices).toContain('Vitrine Funcap');
});

test('encontra um projeto pela descrição sem depender do nome', () => {
  expect(answerQuestion('Qual projeto permite gerar senhas e trabalhar com PDFs?', false).project).toBe(12);
});
