import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Layout/Header';
import HomePage from './pages/HomePage';
import Mappa from './pages/Map';
import PostDetailPage from './pages/PostDetailPage';
import AddCatForm from './components/Forms/AddPostForm';
import RemovePostsPage from './pages/remove-post';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import AuthHttpGuard from './components/AuthHttpGuard';
import ProtectedRoute from './routes/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import NotFoundPage from './pages/NotFoundPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AuthHttpGuard />
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              {/* pubbliche */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/" element={<HomePage />} />
              <Route path="/mappa" element={<Mappa />} />
              <Route path="/post/:id" element={<PostDetailPage />} />
              
              {/* protette */}
              <Route element={<ProtectedRoute />}>
                <Route path="/add-post" element={<AddCatForm />} />
                <Route path="/rimuovi-post" element={<RemovePostsPage />} />
              </Route>

              {/* 404 catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
