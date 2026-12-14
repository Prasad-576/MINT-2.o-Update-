import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from '@context/AuthContext';
import { AppDataProvider } from '@context/AppDataContext';

// MINT ships a single light theme. Clear any theme choice saved by older builds.
localStorage.removeItem('mint_theme');
document.documentElement.classList.remove('dark');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <AppDataProvider>
        <App />
      </AppDataProvider>
    </AuthProvider>
  </StrictMode>,
);
