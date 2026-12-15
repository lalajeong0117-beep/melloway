import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/styles/style.css';
import { shouldHydratePrerenderedRoot } from '@/utils/hydration';
import App from './App';

const rootElement = document.getElementById('root')!;
const appTree = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

const shouldHydrate = shouldHydratePrerenderedRoot(
  window.location.pathname,
  window.location.search,
  rootElement.firstElementChild !== null
);

if (shouldHydrate) {
  ReactDOM.hydrateRoot(rootElement, appTree);
} else {
  ReactDOM.createRoot(rootElement).render(appTree);
}
