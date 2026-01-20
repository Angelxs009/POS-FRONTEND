import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { POSProvider } from './context/POSContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { POSLogin } from './pages/pos/POSLogin';
import { POSPage } from './pages/pos/POSPage';

function App() {
  return (
    <BrowserRouter>
      <POSProvider>
        <Routes>
          <Route path="/login" element={<POSLogin />} />
          <Route
            path="/pos"
            element={
              <ProtectedRoute>
                <POSPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </POSProvider>
    </BrowserRouter>
  );
}

export default App;
