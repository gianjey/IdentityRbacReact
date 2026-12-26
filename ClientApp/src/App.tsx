import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router';
import { setAccessDeniedHandler } from './core/api';
import { useAuth } from './core/auth';
import { Protected } from './core/guards';
import { ChangePassword, ConfirmEmail, ForgotPassword, Login, Manage, Register, ResetPassword } from './pages/account';
import { ArticoliList, ArticoloDetails, ArticoloEdit } from './pages/articoli';
import { GroupDetails, GroupEdit, GroupsList } from './pages/groups';
import { RoleDetails, RoleEdit, RolesList } from './pages/roles';
import { About, Contact, Forbidden, Home, NotFound } from './pages/simple';
import { UserDetails, UserEdit, UsersList } from './pages/users';

const ADMIN = ['Admin'];
const READ = ['Admin', 'Articolo_Read'];

export function App() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Menu aperto o chiuso sugli schermi stretti
  const [menuOpen, setMenuOpen] = useState(false);
  const { load } = auth;

  // Se il server risponde 401 o 403 a una chiamata (sessione scaduta, privilegio appena tolto)
  // l'utente viene portato alla pagina di accesso o a quella di accesso negato.
  useEffect(() => {
    setAccessDeniedHandler((status) => {
      void load().then(() => {
        if (status === 401) {
          const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
          navigate(`/account/login?returnUrl=${returnUrl}`);
        } else {
          navigate('/forbidden', { replace: true });
        }
      });
    });
    return () => setAccessDeniedHandler(() => {});
  }, [load, navigate]);

  useEffect(() => setMenuOpen(false), [location.key]);

  async function logOff() {
    // Prima si lascia la pagina (potrebbe essere protetta), poi si esce
    navigate('/');
    await auth.logout();
  }

  const link = ({ isActive }: { isActive: boolean }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">
            IdentityRbacReact
          </Link>
          <button className="navbar-toggler" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className={'navbar-collapse collapse' + (menuOpen ? ' show' : '')}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item"><NavLink className={link} to="/" end>Home</NavLink></li>
              <li className="nav-item"><NavLink className={link} to="/about">About</NavLink></li>
              <li className="nav-item"><NavLink className={link} to="/contact">Contact</NavLink></li>
              {/* Le voci compaiono solo a chi ha il privilegio: e' una comodita', il controllo lo fa il server */}
              {auth.hasAny(...READ) && <li className="nav-item"><NavLink className={link} to="/articoli">Articolo</NavLink></li>}
              {auth.hasAny(...ADMIN) && (
                <>
                  <li className="nav-item"><NavLink className={link} to="/roles">RolesAdmin</NavLink></li>
                  <li className="nav-item"><NavLink className={link} to="/users">UsersAdmin</NavLink></li>
                  <li className="nav-item"><NavLink className={link} to="/groups">GroupsAdmin</NavLink></li>
                </>
              )}
            </ul>
            <ul className="navbar-nav">
              {auth.me.authenticated ? (
                <>
                  <li className="nav-item"><NavLink className={link} to="/manage">Hello {auth.me.email}!</NavLink></li>
                  <li className="nav-item"><button type="button" className="nav-link btn btn-link" onClick={logOff}>Log off</button></li>
                </>
              ) : (
                <>
                  <li className="nav-item"><NavLink className={link} to="/account/register">Register</NavLink></li>
                  <li className="nav-item"><NavLink className={link} to="/account/login">Log in</NavLink></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container">
        {/* Le protezioni delle rotte evitano di mostrare pagine inutilizzabili;
            i dati restano protetti dal server, che controlla il privilegio a ogni chiamata. */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<Protected><About /></Protected>} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/account/login" element={<Login />} />
          <Route path="/account/register" element={<Register />} />
          <Route path="/account/confirm-email" element={<ConfirmEmail />} />
          <Route path="/account/forgot-password" element={<ForgotPassword />} />
          <Route path="/account/reset-password" element={<ResetPassword />} />
          <Route path="/manage" element={<Protected><Manage /></Protected>} />
          <Route path="/manage/change-password" element={<Protected><ChangePassword /></Protected>} />

          <Route path="/articoli" element={<Protected roles={READ}><ArticoliList /></Protected>} />
          <Route path="/articoli/new" element={<Protected roles={['Articolo_Create']}><ArticoloEdit /></Protected>} />
          <Route path="/articoli/:id" element={<Protected roles={READ}><ArticoloDetails /></Protected>} />
          <Route path="/articoli/:id/edit" element={<Protected roles={['Articolo_Edit']}><ArticoloEdit /></Protected>} />
          <Route path="/articoli/:id/delete" element={<Protected roles={['Articolo_Delete']}><ArticoloDetails confirmDelete /></Protected>} />

          <Route path="/roles" element={<Protected roles={ADMIN}><RolesList /></Protected>} />
          <Route path="/roles/new" element={<Protected roles={ADMIN}><RoleEdit /></Protected>} />
          <Route path="/roles/:id" element={<Protected roles={ADMIN}><RoleDetails /></Protected>} />
          <Route path="/roles/:id/edit" element={<Protected roles={ADMIN}><RoleEdit /></Protected>} />
          <Route path="/roles/:id/delete" element={<Protected roles={ADMIN}><RoleDetails confirmDelete /></Protected>} />

          <Route path="/groups" element={<Protected roles={ADMIN}><GroupsList /></Protected>} />
          <Route path="/groups/new" element={<Protected roles={ADMIN}><GroupEdit /></Protected>} />
          <Route path="/groups/:id" element={<Protected roles={ADMIN}><GroupDetails /></Protected>} />
          <Route path="/groups/:id/edit" element={<Protected roles={ADMIN}><GroupEdit /></Protected>} />
          <Route path="/groups/:id/delete" element={<Protected roles={ADMIN}><GroupDetails confirmDelete /></Protected>} />

          <Route path="/users" element={<Protected roles={ADMIN}><UsersList /></Protected>} />
          <Route path="/users/new" element={<Protected roles={ADMIN}><UserEdit /></Protected>} />
          <Route path="/users/:id" element={<Protected roles={ADMIN}><UserDetails /></Protected>} />
          <Route path="/users/:id/edit" element={<Protected roles={ADMIN}><UserEdit /></Protected>} />
          <Route path="/users/:id/delete" element={<Protected roles={ADMIN}><UserDetails confirmDelete /></Protected>} />

          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <hr className="mt-5" />
        <footer className="text-secondary pb-3">&copy; {new Date().getFullYear()} - IdentityRbacReact</footer>
      </main>
    </>
  );
}
