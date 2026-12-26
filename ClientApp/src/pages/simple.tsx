import { Link } from 'react-router';
import { useAuth } from '../core/auth';
import { useTitle } from '../core/hooks';

export function Home() {
  const auth = useAuth();
  useTitle('IdentityRbacReact');
  return (
    <>
      <div className="p-5 mb-4 bg-light rounded-3">
        <h1 className="display-5">IdentityRbacReact</h1>
        <p className="lead">Users, roles and privileges with ASP.NET Core Identity and React.</p>
        <p>
          A user belongs to one or more groups (the roles); every group grants a set of privileges; every API endpoint declares the
          privilege it requires.
        </p>
        {auth.me.authenticated ? (
          <Link className="btn btn-primary" to="/manage">
            Your account
          </Link>
        ) : (
          <Link className="btn btn-primary" to="/account/login">
            Log in
          </Link>
        )}
      </div>
      <div className="row">
        <div className="col-md-4">
          <h2 className="h4">Privileges</h2>
          <p>
            Named permissions such as <code>Articolo_Edit</code>, checked by the API with <code>RequireRoles("...")</code>.
          </p>
        </div>
        <div className="col-md-4">
          <h2 className="h4">Groups</h2>
          <p>
            A group collects the privileges of a role, for example <em>Users</em> or <em>SuperAdmins</em>.
          </p>
        </div>
        <div className="col-md-4">
          <h2 className="h4">Users</h2>
          <p>A user gets the privileges of all the groups it belongs to.</p>
        </div>
      </div>
    </>
  );
}

export function About() {
  useTitle('About');
  return (
    <>
      <h1>About.</h1>
      <p className="lead">This page is visible only to users who have logged in.</p>
      <p>It needs no privilege: the route only asks for an authenticated user.</p>
    </>
  );
}

export function Contact() {
  useTitle('Contact');
  return (
    <>
      <h1>Contact.</h1>
      <p className="lead">This page is public.</p>
    </>
  );
}

export function Forbidden() {
  useTitle('Forbidden');
  return (
    <>
      <h1 className="text-danger">403</h1>
      <p className="lead">You do not have the privilege required to open this page.</p>
      <p>
        <Link className="btn btn-outline-secondary" to="/">Back to Home</Link>
      </p>
    </>
  );
}

export function NotFound() {
  useTitle('Not found');
  return (
    <>
      <h1 className="text-danger">404</h1>
      <p className="lead">The page or the item you asked for does not exist.</p>
      <p>
        <Link className="btn btn-outline-secondary" to="/">Back to Home</Link>
      </p>
    </>
  );
}
