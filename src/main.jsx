import React from 'react'
import ReactDOM from 'react-dom/client'

import { SupabaseProvider } from './context/SupabaseContext.jsx'
import App from './App.jsx'
import './index.css'

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found. Please ensure your HTML has a div with id="root".');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <SupabaseProvider>
      <App />
    </SupabaseProvider>
  </React.StrictMode>,
)