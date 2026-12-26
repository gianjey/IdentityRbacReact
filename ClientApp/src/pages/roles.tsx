import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, apiErrors } from '../core/api';
import { useItem, useList, useRouteId, useTitle } from '../core/hooks';
import type { Role, RoleDetails as RoleDetailsModel } from '../core/models';
import { Errors, Field, Pager, Search, SortHeader } from '../shared/widgets';
import { NotFound } from './simple';

// Gestione dei privilegi (i "role" di Identity).
export function RolesList() {
  const list = useList<Role>(api.roles.list);
  useTitle('Roles');
  return (
    <>
      <h1>Roles</h1>
      <p>
        <Link className="btn btn-primary" to="/roles/new">
          Create New
        </Link>
      </p>
      <Search onFind={list.find} />
      <Errors errors={list.errors} />
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <SortHeader column="id" onSort={list.toggleSort}>Id</SortHeader>
            <SortHeader column="name" onSort={list.toggleSort}>Name</SortHeader>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {list.data?.items.map((role) => (
            <tr key={role.id}>
              <td>{role.id}</td>
              <td>{role.name}</td>
              <td className="elenco-azioni">
                <Link className="btn btn-sm btn-outline-primary ms-1" to={`/roles/${role.id}/edit`}>Edit</Link>
                <Link className="btn btn-sm btn-outline-secondary ms-1" to={`/roles/${role.id}`}>Details</Link>
                <Link className="btn btn-sm btn-outline-danger ms-1" to={`/roles/${role.id}/delete`}>Delete</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager data={list.data} onGo={list.go} />
    </>
  );
}

export function RoleEdit() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { item, missing } = useItem<RoleDetailsModel>(id === null ? null : () => api.roles.get(id));
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(id === null ? 'Create' : 'Edit');

  useEffect(() => {
    if (item) {
      setName(item.name);
    }
  }, [item]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await (id === null ? api.roles.create({ name }) : api.roles.update(id, { name }));
      navigate('/roles');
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
      <h2 className="h5">Role</h2>
      <hr />
      {(id === null || item) && (
        <div className="row">
          <div className="col-md-6">
            <Errors errors={errors} />
            <form onSubmit={submit}>
              <Field id="Name" label="Role name" required value={name} onChange={setName} />
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {id === null ? 'Create' : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}
      <p className="mt-3">
        <Link className="btn btn-outline-secondary" to="/roles">Back to List</Link>
      </p>
    </>
  );
}

// Dettaglio di un privilegio; con "confirmDelete" chiede conferma e lo cancella.
export function RoleDetails({ confirmDelete = false }: { confirmDelete?: boolean }) {
  const id = useRouteId() ?? 0;
  const navigate = useNavigate();
  const { item: role, missing } = useItem<RoleDetailsModel>(() => api.roles.get(id));
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(confirmDelete ? 'Delete' : 'Details');

  async function remove() {
    setBusy(true);
    try {
      await api.roles.remove(id);
      navigate('/roles');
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
      {confirmDelete ? (
        <>
          <h2 className="h5">Are you sure you want to delete this Role?</h2>
          <p>Deleting this Role will remove it from all the groups and users that have it.</p>
        </>
      ) : (
        <h2 className="h5">Role</h2>
      )}
      <hr />
      <Errors errors={errors} />
      {role && (
        <>
          <dl className="row">
            <dt className="col-sm-3">Name</dt>
            <dd className="col-sm-9">{role.name}</dd>
            <dt className="col-sm-3">Users in this role</dt>
            <dd className="col-sm-9">
              {role.users.length === 0 && <span className="text-secondary">No users in this role.</span>}
              {role.users.map((user) => (
                <div key={user.id}>{user.email}</div>
              ))}
            </dd>
          </dl>
          {confirmDelete ? (
            <button type="button" className="btn btn-danger me-1" disabled={busy} onClick={remove}>
              Delete
            </button>
          ) : (
            <Link className="btn btn-primary me-1" to={`/roles/${role.id}/edit`}>Edit</Link>
          )}
          <Link className="btn btn-outline-secondary" to="/roles">Back to List</Link>
        </>
      )}
    </>
  );
}
