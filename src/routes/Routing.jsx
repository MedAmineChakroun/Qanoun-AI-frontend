import { Route, Routes } from 'react-router-dom';
import RequireAuth from '@/app/auth/RequireAuth.jsx';
import routes from './config.jsx';

// Une route est libre si elle porte `public` ou `auth` (pages de connexion / d'inscription) ;
// toutes les autres (le chat) exigent une session ouverte.
const guard = (route) =>
  route.public || route.auth ? route.element : <RequireAuth>{route.element}</RequireAuth>;

function Routing() {
  return (
    <Routes>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={guard(route)}>
          {route.children?.map((child) => (
            <Route
              key={`${route.path}${child.path}`}
              path={child.path}
              element={guard(child)}
            />
          ))}
        </Route>
      ))}
    </Routes>
  );
}

export default Routing;
