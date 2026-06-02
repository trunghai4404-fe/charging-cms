import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { useEffect } from 'react';
import { useAppSelector } from './redux/hooks';
import AdminLayout from './layouts/AdminLayout';
import Login from './features/auth/Login';
import UnauthorizedPage from './features/auth/UnauthorizedPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Dashboard from './features/dashboard/Dashboard';
import StationsPage from './features/stations/pages/Stations';
import StationDetail from './features/stations/pages/StationDetail';
import './App.css';
import ChargerPage from '@/features/chargers/pages/charger';
import ChargingSessionsPage from '@/features/chargingSessions/pages/ChargingSessionsPage';
import ChargingSessionDetail from '@/features/chargingSessions/pages/ChargingSessionDetail';
import UsersPage from '@/features/users/UsersPage';
import ProfilePage from '@/features/users/ProfilePage';
import VehiclesPage from '@/features/vehicles/pages/VehiclesPage';
import NotificationsPage from '@/features/notifications/NotificationsPage';
import InvoicePage from '@/features/invoices/pages/invoice';
import InvoiceDetailPage from '@/features/invoices/pages/InvoiceDetailPage';
import LoyaltyPage from '@/features/loyalty/pages/LoyaltyPage';
import AnalyticsPage from '@/features/analytics/pages/AnalyticsPage';
import PricingPage from '@/features/pricing/pages/PricingPage';

// Roles
const ADMIN_ONLY = ['ADMIN'];
const ADMIN_AND_OPERATOR = ['ADMIN', 'OPERATOR'];

function App() {
  const { isDarkMode } = useAppSelector((state) => state.theme);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#0EA5E9",
          colorWarning: "#EB5E25",
          fontFamily: '"Nunito", "Nunito Sans", system-ui, sans-serif',
          colorBorder: isDarkMode ? "#303030" : "#E9ECEF",
          colorBgLayout: isDarkMode ? "#141414" : "#F4F7F9",
          borderRadius: 8,
        },
        components: {
          Layout: {
            siderBg: isDarkMode ? "#1f1f1f" : "#ffffff",
            headerBg: isDarkMode ? "#141414" : "#ffffff",
          },
          Menu: {
            itemBg: "transparent",
            itemSelectedBg: isDarkMode ? "rgba(14, 165, 233, 0.15)" : "#E0F2FE",
            itemSelectedColor: "#0EA5E9",
            itemColor: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "#4B5563",
          },
          Table: {
            headerBg: isDarkMode ? "#1d1d1d" : "#EDF2F4",
            headerColor: isDarkMode ? "#fff" : "#111827",
          },
          Card: {
            headerFontSize: 16,
            fontWeightStrong: 600,
          },
        },
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />

            {/* ADMIN + OPERATOR */}
            <Route path="dashboard" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><Dashboard /></ProtectedRoute>
            } />
            <Route path="stations" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><StationsPage /></ProtectedRoute>
            } />
            <Route path="stations/view/:id" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><StationDetail /></ProtectedRoute>
            } />
            <Route path="chargers" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><ChargerPage /></ProtectedRoute>
            } />
            <Route path="sessions" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><ChargingSessionsPage /></ProtectedRoute>
            } />
            <Route path="sessions/view/:id" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><ChargingSessionDetail /></ProtectedRoute>
            } />
            <Route path="vehicles" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><VehiclesPage /></ProtectedRoute>
            } />
            <Route path="pricing" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><PricingPage /></ProtectedRoute>
            } />

            {/* ADMIN ONLY */}
            <Route path="users" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><UsersPage /></ProtectedRoute>
            } />
            <Route path="profile" element={
              <ProtectedRoute allowedRoles={ADMIN_AND_OPERATOR}><ProfilePage /></ProtectedRoute>
            } />
            <Route path="notifications" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><NotificationsPage /></ProtectedRoute>
            } />
            <Route path="invoices" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><InvoicePage /></ProtectedRoute>
            } />
            <Route path="invoices/view/:id" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><InvoiceDetailPage /></ProtectedRoute>
            } />
            <Route path="loyalty" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><LoyaltyPage /></ProtectedRoute>
            } />
            <Route path="analytics" element={
              <ProtectedRoute allowedRoles={ADMIN_ONLY}><AnalyticsPage /></ProtectedRoute>
            } />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
