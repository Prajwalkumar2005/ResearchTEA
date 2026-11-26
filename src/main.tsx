import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StoreProvider } from './state/store';
import { ToastProvider } from './state/toast';
import { PapersProvider } from './state/papers';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PapersProvider>
        <StoreProvider>
          <App />
        </StoreProvider>
      </PapersProvider>
    </ToastProvider>
  </StrictMode>,
);
