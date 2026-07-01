import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import './i18n/i18n.ts';
import HeaderBanner from './components/HeaderBanner/HeaderBanner.tsx';
import RegisterForm from './components/Auth/RegisterForm.tsx';
import LoginForm from './components/Auth/LoginForm.tsx';
import FooterBanner from './components/FooterBanner/FooterBanner.tsx';
import LoadingSpinner from './components/LoadingSpinner.tsx';
import DamageRecords from './components/DamageRecords/DamageRecords.tsx';
import Profile from './components/Profile/Profile.tsx';
import UserChat from './components/Chat/UserChat.tsx';
import MainPage from './components/MainPage.tsx';
import InvestigatorChat from './components/Chat/InvestigatorChat.tsx';
import Users from './components/Profile/Users.tsx';
import ReportDamage from './components/ReportDamage/ReportDamage.tsx';

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<LoadingSpinner />}>
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <HeaderBanner />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/users" element={<Users />} />
            <Route path="/damages" element={<DamageRecords />} />
            <Route path="/chat" element={<UserChat />} />
            <Route path="/investigator-chat" element={<InvestigatorChat />} />
            <Route path="/report" element={<ReportDamage />} />
          </Routes>
        </div>
        <FooterBanner />
      </div>
    </BrowserRouter>
  </Suspense>,
);
