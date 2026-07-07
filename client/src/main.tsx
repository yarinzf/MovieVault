import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { store } from './app/store';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
      <Toaster
        position="bottom-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background:          'rgba(11, 13, 26, 0.97)',
            color:               '#e2e8f0',
            border:              '1px solid rgba(56,189,248,0.14)',
            backdropFilter:      'blur(24px)',
            WebkitBackdropFilter:'blur(24px)',
            borderRadius:        '8px',
            fontSize:            '13px',
            fontFamily:          'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            fontWeight:          '500',
            boxShadow:           '0 4px 24px rgba(0,0,0,0.55), 0 0 0 1px rgba(56,189,248,0.04)',
            maxWidth:            '360px',
          },
          success: { iconTheme: { primary: '#34d399', secondary: '#07080f' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#07080f' } },
        }}
      />
    </Provider>
  </React.StrictMode>
);
