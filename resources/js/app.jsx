import React from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Pages/login';
import OwnerDashboard from './Pages/owner/Dashboard';
import OwnerProducts from './Pages/owner/Products';
import OwnerUpload from './Pages/owner/Upload';
import OwnerReports from './Pages/owner/Reports';
import OwnerStatistics from './Pages/owner/statistics';
import CrewScan from './Pages/crew/Scan';
import './index.css';

const initialData = window.__INITIAL_DATA__ || { users: [] };

function App() {
    const path = window.location.pathname;
    
    // Owner routes
    if (path === '/owner/dashboard') {
        return React.createElement(OwnerDashboard);
    }
    if (path === '/owner/products') {
        return React.createElement(OwnerProducts);
    }
    if (path === '/owner/upload') {
        return React.createElement(OwnerUpload);
    }
    if (path === '/owner/reports') {
        return React.createElement(OwnerReports);
    }
    if (path === '/owner/statistics') {
        return React.createElement(OwnerStatistics);
    }
    
    // Crew routes
    if (path === '/crew/scan') {
        return React.createElement(CrewScan);
    }
    
    // Default: halaman login
    return React.createElement(Login, { users: initialData.users });
}

const root = document.getElementById('app');
if (root) {
    createRoot(root).render(React.createElement(App));
}