import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import store from './app/store.js';
import { AuthProvider } from './app/auth/AuthContext.jsx';
import './index.css';
import './styles/dark.css';
import './libs/i18n/i18n.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
  <AuthProvider>
    <Provider store={store}>
      <App />
    </Provider>
  </AuthProvider>,
  // </React.StrictMode>,
);
