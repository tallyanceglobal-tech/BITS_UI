import './config/globalauth.js'; // must stay first: adds the login token to every backend call
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { trackPageView } from './ga4.js';
import 'antd/dist/reset.css';  
import { RoleProvider } from "./restrictedrolescomponent/roleprovider.jsx"
trackPageView();  
createRoot(document.getElementById('root')).render(
    <RoleProvider>
    <App />
    </RoleProvider> 
);
