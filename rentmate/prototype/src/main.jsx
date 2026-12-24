import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles.css';

document.getElementById('reset-demo').addEventListener('click', () => {
  try {
    const keys = Object.keys(localStorage);
    keys.filter(key => key.startsWith('rentmate_portfolio_')).forEach(key => localStorage.removeItem(key));
    window.location.reload();
  } catch {
    window.location.reload();
  }
});
createRoot(document.getElementById('root')).render(<App />);
