import React from 'react';
import ReactDOM from 'react-dom/client';
import { loadPortfolioLanguage } from './components/PortfolioOpening';
import PortfolioStartup from './components/PortfolioStartup';

const root = ReactDOM.createRoot(document.getElementById('root'));
const language = loadPortfolioLanguage();
document.documentElement.lang = language;
root.render(
  <React.StrictMode>
    <PortfolioStartup />
  </React.StrictMode>
);

