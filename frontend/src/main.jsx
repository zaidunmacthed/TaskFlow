
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
console.log({
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    origin: window.location.origin
});
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <GoogleOAuthProvider
            clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
        >
            <App />
        </GoogleOAuthProvider>
    </StrictMode>,
);
