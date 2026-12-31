import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

import { HomePage } from '@/pages/public/HomePage';
import { EventsExplorePage } from '@/pages/public/EventsExplorePage';
import { EventDetailPage } from '@/pages/public/EventDetailPage';

import { LoginPage } from '@/pages/auth/LoginPage';
import { PortalLoginPage } from '@/pages/auth/PortalLoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

import { ProfilePage } from '@/pages/user/ProfilePage';
import { CheckoutPage } from '@/pages/user/CheckoutPage';
import { MyTicketsPage } from '@/pages/user/MyTicketsPage';
import { SurveyPage } from '@/pages/user/SurveyPage';

import { OrganizerDashboardPage } from '@/pages/organizer/OrganizerDashboardPage';
import { ManageEventsPage } from '@/pages/organizer/ManageEventsPage';
import { CreateEditEventPage } from '@/pages/organizer/CreateEditEventPage';
import { CheckinPage } from '@/pages/organizer/CheckinPage';
import { AiAssistantPage } from '@/pages/organizer/AiAssistantPage';

import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminEventsPage } from '@/pages/admin/AdminEventsPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public & Attendee Shell */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsExplorePage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/my-tickets" element={<MyTicketsPage />} />
          <Route path="/events/:id/survey" element={<SurveyPage />} />
        </Route>
      </Route>

      {/* Auth Shell (Tách riêng từng cổng: Người tham dự / Ban tổ chức / Admin) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/organizer/login" element={<PortalLoginPage mode="ORGANIZER" />} />
        <Route path="/admin/login" element={<PortalLoginPage mode="ADMIN" />} />
        <Route path="/portal/login" element={<Navigate to="/organizer/login" replace />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Organizer & Check-in & AI Portal (Protected) */}
      <Route element={<ProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']} redirectTo="/organizer/login" />}>
        <Route element={<DashboardLayout mode="organizer" />}>
          <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />
          <Route path="/organizer/events" element={<ManageEventsPage />} />
          <Route path="/organizer/events/new" element={<CreateEditEventPage />} />
          <Route path="/organizer/events/:id/edit" element={<CreateEditEventPage />} />
          <Route path="/organizer/checkin" element={<CheckinPage />} />
          <Route path="/organizer/ai" element={<AiAssistantPage />} />
        </Route>
      </Route>

      {/* Admin Portal (Protected strictly for ADMIN) */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login" />}>
        <Route element={<DashboardLayout mode="admin" />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/events" element={<AdminEventsPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
