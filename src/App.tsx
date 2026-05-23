import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { useEffect } from 'react';
import { useAppSelector } from './redux/hooks';
import AdminLayout from './layouts/AdminLayout';
import Login from './features/auth/Login';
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

function App() {
  const { isDarkMode } = useAppSelector((state) => state.theme);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#2563EB",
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
            itemSelectedBg: isDarkMode ? "rgba(37, 99, 235, 0.2)" : "#EFF6FF",
            itemSelectedColor: "#2563EB",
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

          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="stations" element={<StationsPage />} />
            <Route path="stations/view/:id" element={<StationDetail />} />
            <Route path="chargers" element={<ChargerPage />} />
            <Route path="sessions" element={<ChargingSessionsPage />} />
            <Route path="sessions/view/:id" element={<ChargingSessionDetail />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="vehicles" element={<VehiclesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="invoices" element={<InvoicePage />} />
            <Route path="invoices/view/:id" element={<InvoiceDetailPage />} />
            <Route path="loyalty" element={<LoyaltyPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="pricing" element={<PricingPage />} />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
