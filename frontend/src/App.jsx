import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Party from './pages/Party';
import Challans from './pages/Challans';
import Purchases from './pages/Purchases';
import Employees from './pages/Employees';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if token exists on load
    const token = localStorage.getItem('token');
    if (token) setIsAuthenticated(true);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {!isAuthenticated ? (
          <>
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="*" element={<Login setAuth={setIsAuthenticated} />} />
          </>
        ) : (
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="party" element={<Party />} />
            <Route path="challans" element={<Challans />} />
            <Route path="purchases" element={<Purchases />} />
            <Route path="employees" element={<Employees />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
