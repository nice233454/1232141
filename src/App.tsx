import { AuthProvider, useAuth } from './lib/auth';
import { RouterProvider, useRouter } from './lib/router';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CompanyPage from './pages/CompanyPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SavedPage from './pages/SavedPage';
import { useEffect } from 'react';

function AppRoutes() {
  const { path, params } = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      const input = document.querySelector('input[type="text"]') as HTMLInputElement;
      if (input) {
        input.value = q;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }, [path]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const protectedPages = ['/saved'];
  if (!user && protectedPages.includes(path)) {
    return <LoginPage />;
  }

  if (path === '/login') return <LoginPage />;
  if (path === '/register') return <RegisterPage />;
  if (path === '/saved') return <SavedPage />;
  if (path.startsWith('/company/') && params.inn) return <CompanyPage />;
  return <HomePage />;
}

function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </RouterProvider>
    </AuthProvider>
  );
}

export default App;
