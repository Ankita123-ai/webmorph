import App from './App';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { NotFoundPage } from './components/NotFoundPage';
import { useHashRoute } from './router';

export function RootRouter() {
  const route = useHashRoute();

  if (route.name === 'landing') {
    return <LandingPage />;
  }

  if (route.name === 'login') {
    return <LoginPage />;
  }

  if (route.name === 'app') {
    return <App />;
  }

  return <NotFoundPage path={route.path} />;
}
