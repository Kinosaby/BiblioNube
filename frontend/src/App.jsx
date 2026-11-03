import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';

import WelcomePage from './pages/auth/WelcomePage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';

import DashboardPage from './pages/admin/DashboardPage.jsx';
import BooksAdminPage from './pages/admin/BooksAdminPage.jsx';
import AuthorsCategoriesPage from './pages/admin/AuthorsCategoriesPage.jsx';
import CopiesAdminPage from './pages/admin/CopiesAdminPage.jsx';
import LoansAdminPage from './pages/admin/LoansAdminPage.jsx';
import OverdueLoansPage from './pages/admin/OverdueLoansPage.jsx';
import UsersAdminPage from './pages/admin/UsersAdminPage.jsx';
import StatisticsPage from './pages/admin/StatisticsPage.jsx';

import CatalogPage from './pages/student/CatalogPage.jsx';
import BookDetailPage from './pages/student/BookDetailPage.jsx';
import MyLoansPage from './pages/student/MyLoansPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Pantalla Inicial de Bienvenida y Autenticación */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Portal de Consulta Pública y para Alumnos */}
      <Route element={<StudentLayout />}>
        <Route path="/catalogo" element={<CatalogPage />} />
        <Route path="/catalogo/:id" element={<BookDetailPage />} />
        <Route
          path="/mis-prestamos"
          element={
            <ProtectedRoute rolesPermitidos={['alumno', 'bibliotecario']}>
              <MyLoansPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Panel Administrativo Exclusivo para Bibliotecarios */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute rolesPermitidos={['bibliotecario']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="libros" element={<BooksAdminPage />} />
        <Route path="catalogos" element={<AuthorsCategoriesPage />} />
        <Route path="ejemplares" element={<CopiesAdminPage />} />
        <Route path="prestamos" element={<LoansAdminPage />} />
        <Route path="vencidos" element={<OverdueLoansPage />} />
        <Route path="usuarios" element={<UsersAdminPage />} />
        <Route path="estadisticas" element={<StatisticsPage />} />
      </Route>

      {/* Redirección para rutas desconocidas */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
