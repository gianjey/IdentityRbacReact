import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, apiErrors } from '../core/api';
import { useItem, useList, useRouteId, useTitle } from '../core/hooks';
import type { Group, GroupDetails as GroupDetailsModel, Role } from '../core/models';
import { CheckList, Errors, Field, Pager, Search, SortHeader, toggled } from '../shared/widgets';
import { NotFound } from './simple';

// Gestione dei gruppi (i ruoli) e dei privilegi che concedono.
export function GroupsList() {
  const list = useList<Group>(api.groups.list);
  useTitle('Groups');
  return (
    <>
      <h1>Groups</h1>
      <p>
        <Link className="btn btn-primary" to="/groups/new">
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
            <SortHeader column="description" onSort={list.toggleSort}>Description</SortHeader>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {list.data?.items.map((group) => (
            <tr key={group.id}>
              <td>{group.id}</td>
              <td>{group.name}</td>
              <td>{group.description}</td>
              <td className="elenco-azioni">
                <Link className="btn btn-sm btn-outline-primary ms-1" to={`/groups/${group.id}/edit`}>Edit</Link>
                <Link className="btn btn-sm btn-outline-secondary ms-1" to={`/groups/${group.id}`}>Details</Link>
                <Link className="btn btn-sm btn-outline-danger ms-1" to={`/groups/${group.id}/delete`}>Delete</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager data={list.data} onGo={list.go} />
    </>
  );
}

export function GroupEdit() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { item: allRoles } = useItem<Role[]>(api.allRoles);
  const { item, missing } = useItem<GroupDetailsModel>(id === null ? null : () => api.groups.get(id));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  // Nomi dei privilegi spuntati
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(id === null ? 'Create' : 'Edit');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description ?? '');
      setSelected(new Set(item.roles));
    }
  }, [item]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const body = { name, description, roles: [...selected] };
    try {
      await (id === null ? api.groups.create(body) : api.groups.update(id, body));
      navigate('/groups');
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
      <h2 className="h5">ApplicationGroup</h2>
      <hr />
      {allRoles && (id === null || item) && (
        <div className="row">
          <div className="col-md-6">
            <Errors errors={errors} />
            <form onSubmit={submit}>
              <Field id="Name" label="Name" required value={name} onChange={setName} />
              <Field id="Description" label="Description" value={description} onChange={setDescription} />
              <CheckList
                legend="Permissions"
                prefix="role"
                options={allRoles.map((role) => ({ key: role.name, label: role.name }))}
                selected={selected}
                onToggle={(role) => setSelected(toggled(selected, role))}
              />
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {id === null ? 'Create' : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}
      <p className="mt-3">
        <Link className="btn btn-outline-secondary" to="/groups">Back to List</Link>
      </p>
    </>
  );
}

// Dettaglio di un gruppo; con "confirmDelete" chiede conferma e lo cancella.
export function GroupDetails({ confirmDelete = false }: { confirmDelete?: boolean }) {
  const id = useRouteId() ?? 0;
  const navigate = useNavigate();
  const { item: group, missing } = useItem<GroupDetailsModel>(() => api.groups.get(id));
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(confirmDelete ? 'Delete' : 'Details');

  async function remove() {
    setBusy(true);
    try {
      await api.groups.remove(id);
      navigate('/groups');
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
          <h2 className="h5">Are you sure you want to delete this Group?</h2>
          <p>The users of this group will lose the privileges it grants.</p>
        </>
      ) : (
        <h2 className="h5">ApplicationGroup</h2>
      )}
      <hr />
      <Errors errors={errors} />
      {group && (
        <>
          <dl className="row">
            <dt className="col-sm-3">Name</dt>
            <dd className="col-sm-9">{group.name}</dd>
            <dt className="col-sm-3">Description</dt>
            <dd className="col-sm-9">{group.description}</dd>
            <dt className="col-sm-3">Permissions</dt>
            <dd className="col-sm-9">
              {group.roles.length === 0 && <span className="text-secondary">No permissions in this group.</span>}
              {group.roles.map((role) => (
                <span className="badge text-bg-secondary me-1" key={role}>
                  {role}
                </span>
              ))}
            </dd>
            <dt className="col-sm-3">Users</dt>
            <dd className="col-sm-9">
              {group.users.length === 0 && <span className="text-secondary">No users in this group.</span>}
              {group.users.map((user) => (
                <div key={user.id}>{user.email}</div>
              ))}
            </dd>
          </dl>
          {confirmDelete ? (
            <button type="button" className="btn btn-danger me-1" disabled={busy} onClick={remove}>
              Delete
            </button>
          ) : (
            <Link className="btn btn-primary me-1" to={`/groups/${group.id}/edit`}>Edit</Link>
          )}
          <Link className="btn btn-outline-secondary" to="/groups">Back to List</Link>
        </>
      )}
    </>
  );
}
