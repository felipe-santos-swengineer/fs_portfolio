import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MarketStall } from './MarketStalls';

test('a vitrine de tecnologias permite explorar diferentes áreas', () => {
  render(<MarketStall type="technologies" />);
  fireEvent.click(screen.getByRole('button', { name: 'Dados' }));
  expect(screen.getByRole('status').textContent).toMatch(/PostgreSQL.*MongoDB/);
  fireEvent.click(screen.getByRole('button', { name: 'Front-end' }));
  expect(screen.getByRole('status').textContent).toMatch(/React, Next\.js.*TypeScript/);
  expect(screen.getByRole('button', { name: 'Front-end' }).getAttribute('aria-pressed')).toBe('true');
});

test('a barraca de experiência mostra a trajetória selecionada', () => {
  render(<MarketStall type="experience" />);
  fireEvent.click(screen.getByRole('button', { name: 'TOTVS' }));
  expect(screen.getByRole('status').textContent).toMatch(/Protheus.*AdvPL/);
});

test.each([
  ['pt-BR', 'Formação Engenheiro de IA Generativa 2026: IA na Prática', 'Em andamento', 'Python, IA generativa e agentes'],
  ['en-US', 'Generative AI Engineer Training 2026: AI in Practice', 'In progress', 'Python, generative AI and agents'],
])('as barracas mostram a formação em andamento e as competências de IA em %s', (language, course, progress, skills) => {
  const { unmount } = render(<MarketStall type="education" language={language} />);
  expect(screen.queryByRole('button', { name: /Google UX Design/i })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: course }));
  expect(screen.getByRole('status')).toHaveTextContent(progress);
  unmount();

  render(<MarketStall type="technologies" language={language} />);
  fireEvent.click(screen.getByRole('button', { name: skills }));
  expect(screen.getByRole('status')).toHaveTextContent(/LLMs.*RAG.*fine-tuning.*MCP/);
});
