import { useEffect } from 'react';
import App from './App';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { NotFoundPage } from './components/NotFoundPage';
import { navigate, useHashRoute } from './router';
import { useAuthStore } from './store/authStore';

export function RootRouter() {
  const route = useHashRoute();
  const session = useAuthStore((s) => s.session);
  const redirectAfterLogin = useAuthStore((s) => s.redirectAfterLogin);
  const setRedirectAfterLogin = useAuthStore((s) => s.setRedirectAfterLogin);

  useEffect(() => {
    if (route.name === 'app' && !session) {
      const requested = route.page
        ? `/app/${encodeURIComponent(route.page)}`
        : '/app';
      setRedirectAfterLogin(requested);
      navigate('/login');
      return;
    }

    if (route.name === 'login' && session) {
      const target = redirectAfterLogin ?? '/app';
      if (redirectAfterLogin) {
        setRedirectAfterLogin(null);
      }
      navigate(target);
    }
  }, [route, session, redirectAfterLogin, setRedirectAfterLogin]);

  if (route.name === 'landing') {
    return <LandingPage />;
  }

  if (route.name === 'login') {
    if (session) return null;
    return (
      <LoginPage
        onSuccessRedirect={() => {
          const target = useAuthStore.getState().redirectAfterLogin ?? '/app';
          setRedirectAfterLogin(null);
          navigate(target);
        }}
      />
    );
  }

  if (route.name === 'app') {
    if (!session) return null;
    return <App page={route.page} />;
  }

  return <NotFoundPage path={route.path} />;
}
