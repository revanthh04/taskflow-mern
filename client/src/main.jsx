import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'hsl(224, 18%, 10%)',
            color: 'hsl(220, 15%, 95%)',
            border: '1px solid hsl(224, 14%, 22%)',
            fontFamily: "'Inter', sans-serif",
            fontSize: '14px',
          },
          success: { iconTheme: { primary: 'hsl(142, 71%, 45%)', secondary: 'hsl(224, 18%, 10%)' } },
          error:   { iconTheme: { primary: 'hsl(0, 84%, 60%)', secondary: 'hsl(224, 18%, 10%)' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
