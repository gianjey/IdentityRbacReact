import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, apiErrors, safeReturnUrl } from '../core/api';
import { useAuth } from '../core/auth';
import { useTitle } from '../core/hooks';
import { Errors, Field } from '../shared/widgets';

export function Login() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle('Log in');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await auth.login(email, password, rememberMe);
      navigate(safeReturnUrl(params.get('returnUrl')), { replace: true });
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Log in.</h1>
      <div className="row">
        <div className="col-md-6">
          <h2 className="h5">Use a local account to log in.</h2>
          <hr />
          <Errors errors={errors} />
          <form onSubmit={submit}>
            <Field id="Email" label="Email" type="email" autoComplete="username" required value={email} onChange={setEmail} />
            <Field id="Password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={setPassword} />
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                id="RememberMe"
                name="RememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="RememberMe">
                Remember me?
              </label>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Log in
            </button>
          </form>
          <p className="mt-3">
            <Link to="/account/register">Register as a new user</Link>
          </p>
          <p>
            <Link to="/account/forgot-password">Forgot your password?</Link>
          </p>
        </div>
      </div>
    </>
  );
}

// In sviluppo, senza posta configurata, il server restituisce il link che avrebbe inviato per email.
function DemoLink({ link, text }: { link: string | null; text: string }) {
  if (!link) {
    return null;
  }
  return (
    <p className="alert alert-warning">
      DEMO: no mail server is configured, so the link is shown here instead of being sent: <a href={link}>{text}</a>
    </p>
  );
}

export function Register() {
  const [model, setModel] = useState({ email: '', name: '', surName: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  useTitle('Register');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setLink((await api.register(model)).link);
      setDone(true);
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <h1>Check your email.</h1>
        <p className="lead">
          Please check your email and confirm your account: you must be confirmed before you can reset your password.
        </p>
        <DemoLink link={link} text="confirm the account" />
      </>
    );
  }
  return (
    <>
      <h1>Register.</h1>
      <div className="row">
        <div className="col-md-6">
          <h2 className="h5">Create a new account.</h2>
          <hr />
          <Errors errors={errors} />
          <form onSubmit={submit}>
            <Field id="Email" label="Email" type="email" autoComplete="username" required value={model.email} onChange={(email) => setModel({ ...model, email })} />
            <Field id="Name" label="Name" value={model.name} onChange={(name) => setModel({ ...model, name })} />
            <Field id="SurName" label="SurName" value={model.surName} onChange={(surName) => setModel({ ...model, surName })} />
            <Field id="Password" label="Password" type="password" autoComplete="new-password" required value={model.password} onChange={(password) => setModel({ ...model, password })} />
            <Field id="ConfirmPassword" label="Confirm password" type="password" autoComplete="new-password" required value={model.confirmPassword} onChange={(confirmPassword) => setModel({ ...model, confirmPassword })} />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Register
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export function ConfirmEmail() {
  const [params] = useSearchParams();
  const userId = Number(params.get('userId'));
  const code = params.get('code') ?? '';
  const valid = Number.isInteger(userId) && userId > 0 && code !== '';
  const [state, setState] = useState<'wait' | 'ok' | 'error'>(valid ? 'wait' : 'error');
  useTitle('Confirm Email');

  useEffect(() => {
    if (!valid) {
      return;
    }
    let alive = true;
    api.confirmEmail(userId, code).then(
      () => alive && setState('ok'),
      () => alive && setState('error'),
    );
    return () => {
      alive = false;
    };
  }, [valid, userId, code]);

  if (state === 'ok') {
    return (
      <>
        <h1>Confirm Email.</h1>
        <p className="lead">
          Thank you for confirming your email. Please <Link to="/account/login">click here to log in</Link>.
        </p>
      </>
    );
  }
  if (state === 'error') {
    return (
      <>
        <h1 className="text-danger">Error.</h1>
        <p className="lead">The confirmation link is not valid.</p>
      </>
    );
  }
  return null;
}

export function ForgotPassword() {
  const [params] = useSearchParams();
  // L'amministratore arriva qui dalla pagina di un utente, con l'email gia' compilata
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  useTitle('Forgot your password?');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setLink((await api.forgotPassword(email)).link);
      setDone(true);
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <h1>Forgot Password Confirmation.</h1>
        <p className="lead">Please check your email to reset your password.</p>
        <DemoLink link={link} text="reset the password" />
      </>
    );
  }
  return (
    <>
      <h1>Forgot your password?</h1>
      <div className="row">
        <div className="col-md-6">
          <h2 className="h5">Enter your email.</h2>
          <hr />
          <Errors errors={errors} />
          <form onSubmit={submit}>
            <Field id="Email" label="Email" type="email" required value={email} onChange={setEmail} />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Email Link
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const code = params.get('code') ?? '';
  const [model, setModel] = useState({ email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useTitle('Reset password');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.resetPassword({ ...model, code });
      setDone(true);
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <h1>Reset password confirmation.</h1>
        <p className="lead">
          Your password has been reset. Please <Link to="/account/login">click here to log in</Link>.
        </p>
      </>
    );
  }
  if (!code) {
    return (
      <>
        <h1 className="text-danger">Error.</h1>
        <p className="lead">The reset link is not valid.</p>
      </>
    );
  }
  return (
    <>
      <h1>Reset password.</h1>
      <div className="row">
        <div className="col-md-6">
          <h2 className="h5">Reset your password.</h2>
          <hr />
          <Errors errors={errors} />
          <form onSubmit={submit}>
            <Field id="Email" label="Email" type="email" autoComplete="username" required value={model.email} onChange={(email) => setModel({ ...model, email })} />
            <Field id="Password" label="Password" type="password" autoComplete="new-password" required value={model.password} onChange={(password) => setModel({ ...model, password })} />
            <Field id="ConfirmPassword" label="Confirm password" type="password" autoComplete="new-password" required value={model.confirmPassword} onChange={(confirmPassword) => setModel({ ...model, confirmPassword })} />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Reset
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

// Profilo dell'utente collegato: i suoi gruppi e i privilegi che ne derivano.
export function Manage() {
  const { me } = useAuth();
  const [params] = useSearchParams();
  useTitle('Manage');
  return (
    <>
      <h1>Manage.</h1>
      {params.has('changed') && <p className="alert alert-success">Your password has been changed.</p>}
      <h2 className="h5">Your account</h2>
      <hr />
      <dl className="row">
        <dt className="col-sm-3">Email</dt>
        <dd className="col-sm-9">{me.email}</dd>
        <dt className="col-sm-3">Name</dt>
        <dd className="col-sm-9">
          {me.name} {me.surName}
        </dd>
        <dt className="col-sm-3">Password</dt>
        <dd className="col-sm-9">
          <Link to="/manage/change-password">Change your password</Link>
        </dd>
        <dt className="col-sm-3">Groups</dt>
        <dd className="col-sm-9">
          {me.groups.length === 0 && <span className="text-secondary">None</span>}
          {me.groups.map((group) => (
            <span className="badge text-bg-primary me-1" key={group}>
              {group}
            </span>
          ))}
        </dd>
        <dt className="col-sm-3">Privileges</dt>
        <dd className="col-sm-9">
          {me.roles.length === 0 && <span className="text-secondary">None</span>}
          {me.roles.map((role) => (
            <span className="badge text-bg-secondary me-1" key={role}>
              {role}
            </span>
          ))}
        </dd>
      </dl>
    </>
  );
}

export function ChangePassword() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [model, setModel] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle('Change Password');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.changePassword(model);
      // Il cookie di accesso e' stato rinnovato: si rilegge anche il token anti-CSRF
      await auth.load();
      navigate('/manage?changed=1');
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Change Password.</h1>
      <div className="row">
        <div className="col-md-6">
          <h2 className="h5">Change Password Form</h2>
          <hr />
          <Errors errors={errors} />
          <form onSubmit={submit}>
            <Field id="OldPassword" label="Current password" type="password" autoComplete="current-password" required value={model.oldPassword} onChange={(oldPassword) => setModel({ ...model, oldPassword })} />
            <Field id="NewPassword" label="New password" type="password" autoComplete="new-password" required value={model.newPassword} onChange={(newPassword) => setModel({ ...model, newPassword })} />
            <Field id="ConfirmPassword" label="Confirm new password" type="password" autoComplete="new-password" required value={model.confirmPassword} onChange={(confirmPassword) => setModel({ ...model, confirmPassword })} />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Change password
            </button>
          </form>
          <p className="mt-3">
            <Link className="btn btn-outline-secondary" to="/manage">Back to your account</Link>
          </p>
        </div>
      </div>
    </>
  );
}
