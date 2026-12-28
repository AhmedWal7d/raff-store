import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider, CartProvider, ToastProvider } from './store.jsx';
import './styles.css';

const boot = document.getElementById('boot');
const dismissBoot = () => {
  if (!boot) return;
  boot.classList.add('is-done');
  setTimeout(() => boot.remove(), 240);
};

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

requestAnimationFrame(() => requestAnimationFrame(dismissBoot));
