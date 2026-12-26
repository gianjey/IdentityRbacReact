import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, apiErrors } from '../core/api';
import { useAuth } from '../core/auth';
import { useItem, useList, useRouteId, useTitle } from '../core/hooks';
import type { Articolo } from '../core/models';
import { Errors, Field, Pager, Search, SortHeader } from '../shared/widgets';
import { NotFound } from './simple';

// Esempio di pagine protette: ogni comando compare solo a chi ha il privilegio corrispondente.
export function ArticoliList() {
  const auth = useAuth();
  const list = useList<Articolo>(api.articoli.list);
  useTitle('Articoli');
  return (
    <>
      <h1>Articoli</h1>
      {auth.hasAny('Articolo_Create') && (
        <p>
          <Link className="btn btn-primary" to="/articoli/new">
            Create New
          </Link>
        </p>
      )}
      <Search onFind={list.find} />
      <Errors errors={list.errors} />
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <SortHeader column="id" onSort={list.toggleSort}>Id</SortHeader>
            <SortHeader column="titolo" onSort={list.toggleSort}>Titolo</SortHeader>
            <th>Testo</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {list.data?.items.map((articolo) => (
            <tr key={articolo.id}>
              <td>{articolo.id}</td>
              <td>{articolo.titolo}</td>
              <td>{articolo.testo}</td>
              <td className="elenco-azioni">
                {auth.hasAny('Articolo_Edit') && (
                  <>
                    <Link className="btn btn-sm btn-outline-primary ms-1" to={`/articoli/${articolo.id}/edit`}>Edit</Link>
                  </>
                )}
                <Link className="btn btn-sm btn-outline-secondary ms-1" to={`/articoli/${articolo.id}`}>Details</Link>
                {auth.hasAny('Articolo_Delete') && (
                  <>
                    <Link className="btn btn-sm btn-outline-danger ms-1" to={`/articoli/${articolo.id}/delete`}>Delete</Link>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager data={list.data} onGo={list.go} />
    </>
  );
}

export function ArticoloEdit() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { item, missing } = useItem<Articolo>(id === null ? null : () => api.articoli.get(id));
  const [titolo, setTitolo] = useState('');
  const [testo, setTesto] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(id === null ? 'Create' : 'Edit');

  useEffect(() => {
    if (item) {
      setTitolo(item.titolo);
      setTesto(item.testo);
    }
  }, [item]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const body = { titolo, testo };
    try {
      await (id === null ? api.articoli.create(body) : api.articoli.update(id, body));
      navigate('/articoli');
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
      <h2 className="h5">Articolo</h2>
      <hr />
      {(id === null || item) && (
        <div className="row">
          <div className="col-md-6">
            <Errors errors={errors} />
            <form onSubmit={submit}>
              <Field id="Titolo" label="Titolo" maxLength={50} required value={titolo} onChange={setTitolo} />
              <div className="mb-3">
                <label className="form-label" htmlFor="Testo">
                  Testo
                </label>
                <textarea
                  className="form-control"
                  id="Testo"
                  name="Testo"
                  rows={4}
                  maxLength={255}
                  required
                  value={testo}
                  onChange={(e) => setTesto(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {id === null ? 'Create' : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}
      <p className="mt-3">
        <Link className="btn btn-outline-secondary" to="/articoli">Back to List</Link>
      </p>
    </>
  );
}

// Dettaglio di un articolo; con "confirmDelete" chiede conferma e lo cancella.
export function ArticoloDetails({ confirmDelete = false }: { confirmDelete?: boolean }) {
  const id = useRouteId() ?? 0;
  const auth = useAuth();
  const navigate = useNavigate();
  const { item: articolo, missing } = useItem<Articolo>(() => api.articoli.get(id));
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useTitle(confirmDelete ? 'Delete' : 'Details');

  async function remove() {
    setBusy(true);
    try {
      await api.articoli.remove(id);
      navigate('/articoli');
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
      <h2 className="h5">{confirmDelete ? 'Are you sure you want to delete this?' : 'Articolo'}</h2>
      <hr />
      <Errors errors={errors} />
      {articolo && (
        <>
          <dl className="row">
            <dt className="col-sm-3">Titolo</dt>
            <dd className="col-sm-9">{articolo.titolo}</dd>
            <dt className="col-sm-3">Testo</dt>
            <dd className="col-sm-9">{articolo.testo}</dd>
          </dl>
          {confirmDelete ? (
            <>
              <button type="button" className="btn btn-danger me-1" disabled={busy} onClick={remove}>
                Delete
              </button>
            </>
          ) : (
            auth.hasAny('Articolo_Edit') && (
              <>
                <Link className="btn btn-primary me-1" to={`/articoli/${articolo.id}/edit`}>Edit</Link>
              </>
            )
          )}
          <Link className="btn btn-outline-secondary" to="/articoli">Back to List</Link>
        </>
      )}
    </>
  );
}
