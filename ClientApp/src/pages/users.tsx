import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, apiErrors } from '../core/api';
import { useItem, useList, useRouteId, useTitle } from '../core/hooks';
import type { NamedItem, User, UserDetails as UserDetailsModel } from '../core/models';
import { CheckList, Errors, Field, Pager, Search, SortHeader, toggled } from '../shared/widgets';
import { NotFound } from './simple';

// Gestione degli utenti e dei gruppi a cui appartengono.
export function UsersList() {
  const list = useList<User>(api.users.list);
  useTitle('Users');
  return (
    <>
      <h1>Users</h1>
      <p>
        <Link className="btn btn-primary" to="/users/new">
          Create New
        </Link>
      </p>
      <Search onFind={list.find} />
      <Errors errors={list.errors} />
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <SortHeader column="id" onSort={list.toggleSort}>Id</SortHeader>
            <SortHeader column="email" onSort={list.toggleSort}>UserName</SortHeader>
            <SortHeader column="name" onSort={list.toggleSort}>Name</SortHeader>
            <SortHeader column="surname" onSort={list.toggleSort}>SurName</SortHeader>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {list.data?.items.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.email}</td>
              <td>{user.name}</td>
              <td>{user.surName}</td>
              <td className="elenco-azioni">
                <Link className="btn btn-sm btn-outline-primary ms-1" to={`/users/${user.id}/edit`}>Edit</Link>
                <Link className="btn btn-sm btn-outline-secondary ms-1" to={`/users/${user.id}`}>Details</Link>
                <Link className="btn btn-sm btn-outline-danger ms-1" to={`/users/${user.id}/delete`}>Delete</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager data={list.data} onGo={list.go} />
    </>
  );
}

export function UserEdit() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { item: allGroups } = useItem<NamedItem[]>(api.allGroups);
  const { item, missing } = useItem<UserDetailsModel>(id === null ? null : () => api.users.get(id));
  const [model, setModel] = useState({ email: '', name: '', surName: '', password: '', confirmPassword: '' });
  // Id dei gruppi spuntati
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(id === null ? 'Create' : 'Edit');

  useEffect(() => {
    if (item) {
      setModel((m) => ({ ...m, email: item.email, name: item.name ?? '', surName: item.surName ?? '' }));
      setSelected(new Set(item.groups.map((group) => group.id)));
    }
  }, [item]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const groupIds = [...selected];
    try {
      await (id === null
        ? api.users.create({ ...model, groupIds })
        : api.users.update(id, { email: model.email, name: model.name, surName: model.surName, groupIds }));
      navigate('/users');
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  if (missing) {
    return <NotFound />;
  }
  return (
    <>
      <h1>{id === null ? 'Create.' : 'Edit.'}</h1>
      <h2 className="h5">{id === null ? 'Create a new account.' : 'User'}</h2>
      <hr />
      {allGroups && (id === null || item) && (
        <div className="row">
          <div className="col-md-6">
            <Errors errors={errors} />
            <form onSubmit={submit}>
              <Field id="Email" label="Email" type="email" autoComplete="off" required value={model.email} onChange={(email) => setModel({ ...model, email })} />
              <Field id="Name" label="Name" value={model.name} onChange={(name) => setModel({ ...model, name })} />
              <Field id="SurName" label="SurName" value={model.surName} onChange={(surName) => setModel({ ...model, surName })} />
              {id === null && (
                <>
                  <Field id="Password" label="Password" type="password" autoComplete="new-password" required value={model.password} onChange={(password) => setModel({ ...model, password })} />
                  <Field id="ConfirmPassword" label="Confirm password" type="password" autoComplete="new-password" required value={model.confirmPassword} onChange={(confirmPassword) => setModel({ ...model, confirmPassword })} />
                </>
              )}
              <CheckList
                legend={id === null ? 'Select User Groups' : 'This User belongs to the following Groups'}
                prefix="group"
                options={allGroups.map((group) => ({ key: group.id, label: group.name }))}
                selected={selected}
                onToggle={(groupId) => setSelected(toggled(selected, groupId))}
              />
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {id === null ? 'Create' : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}
      <p className="mt-3">
        <Link className="btn btn-outline-secondary" to="/users">Back to List</Link>
      </p>
    </>
  );
}

// Dettaglio di un utente; con "confirmDelete" chiede conferma e lo cancella.
export function UserDetails({ confirmDelete = false }: { confirmDelete?: boolean }) {
  const id = useRouteId() ?? 0;
  const navigate = useNavigate();
  const { item: user, missing } = useItem<UserDetailsModel>(() => api.users.get(id));
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(confirmDelete ? 'Delete' : 'Details');

  async function remove() {
    setBusy(true);
    try {
      await api.users.remove(id);
      navigate('/users');
    } catch (error) {
      setErrors(apiErrors(error));
      setBusy(false);
    }
  }

  if (missing) {
    return <NotFound />;
  }
  return (
    <>
      <h1>{confirmDelete ? 'Delete.' : 'Details.'}</h1>
      <h2 className="h5">{confirmDelete ? 'Are you sure you want to delete this User?' : 'User'}</h2>
      <hr />
      <Errors errors={errors} />
      {user && (
        <>
          <dl className="row">
            <dt className="col-sm-3">UserName</dt>
            <dd className="col-sm-9">{user.email}</dd>
            <dt className="col-sm-3">Name</dt>
            <dd className="col-sm-9">{user.name}</dd>
            <dt className="col-sm-3">SurName</dt>
            <dd className="col-sm-9">{user.surName}</dd>
            <dt className="col-sm-3">Groups</dt>
            <dd className="col-sm-9">
              {user.groups.length === 0 && <span className="text-secondary">No Groups found for this user.</span>}
              {user.groups.map((group) => (
                <span className="badge text-bg-primary me-1" key={group.id}>
                  {group.name}
                </span>
              ))}
            </dd>
          </dl>
          {confirmDelete ? (
            <button type="button" className="btn btn-danger me-1" disabled={busy} onClick={remove}>
              Delete
            </button>
          ) : (
            <>
              <Link className="btn btn-primary me-1" to={`/users/${user.id}/edit`}>Edit</Link>
              <Link className="btn btn-outline-secondary me-1" to={`/account/forgot-password?email=${encodeURIComponent(user.email)}`}>Reset password</Link>
            </>
          )}
          <Link className="btn btn-outline-secondary" to="/users">Back to List</Link>
        </>
      )}
    </>
  );
}
