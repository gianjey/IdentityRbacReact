import { useState, type FormEvent, type ReactNode } from 'react';
import type { Paged } from '../core/models';

// Elenco dei messaggi di errore sopra un form.
export function Errors({ errors }: { errors: string[] }) {
  if (errors.length === 0) {
    return null;
  }
  return (
    <div className="alert alert-danger validation-summary-errors" role="alert">
      <ul className="mb-0">
        {errors.map((error, index) => (
          <li key={index}>{error}</li>
        ))}
      </ul>
    </div>
  );
}

// Casella di ricerca degli elenchi.
export function Search({ onFind }: { onFind: (text: string) => void }) {
  const [text, setText] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    onFind(text);
  }

  return (
    <form className="row row-cols-auto g-2 align-items-center my-3" onSubmit={submit}>
      <div className="col">
        <label className="col-form-label" htmlFor="search">
          Find by name:
        </label>
      </div>
      <div className="col">
        <input className="form-control" id="search" name="search" value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="col">
        <button type="submit" className="btn btn-outline-secondary">
          Search
        </button>
      </div>
    </form>
  );
}

// Intestazione di colonna su cui si puo' ordinare.
export function SortHeader({ column, onSort, children }: { column: string; onSort: (column: string) => void; children: ReactNode }) {
  return (
    <th>
      <button type="button" className="btn btn-link p-0 fw-bold" onClick={() => onSort(column)}>
        {children}
      </button>
    </th>
  );
}

// Numeri di pagina sotto un elenco.
export function Pager({ data, onGo }: { data: Paged<unknown> | null; onGo: (page: number) => void }) {
  if (data === null) {
    return null;
  }
  const pages = Array.from({ length: data.pageCount }, (_, i) => i + 1);
  return (
    <>
      <p className="text-secondary">
        Page {data.page} of {data.pageCount}
      </p>
      {data.pageCount > 1 && (
        <nav aria-label="Pages">
          <ul className="pagination">
            <li className={'page-item' + (data.page <= 1 ? ' disabled' : '')}>
              <button type="button" className="page-link" disabled={data.page <= 1} onClick={() => onGo(data.page - 1)}>
                &laquo;
              </button>
            </li>
            {pages.map((n) => (
              <li key={n} className={'page-item' + (n === data.page ? ' active' : '')}>
                <button type="button" className="page-link" onClick={() => onGo(n)}>
                  {n}
                </button>
              </li>
            ))}
            <li className={'page-item' + (data.page >= data.pageCount ? ' disabled' : '')}>
              <button type="button" className="page-link" disabled={data.page >= data.pageCount} onClick={() => onGo(data.page + 1)}>
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}

// Campo di testo di un form con la sua etichetta.
export function Field(props: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  maxLength?: number;
}) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={props.id}>
        {props.label}
      </label>
      <input
        className="form-control"
        id={props.id}
        name={props.id}
        type={props.type ?? 'text'}
        required={props.required}
        autoComplete={props.autoComplete}
        maxLength={props.maxLength}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </div>
  );
}

// Elenco di caselle da spuntare (privilegi di un gruppo, gruppi di un utente).
export function CheckList<K extends string | number>(props: {
  legend: string;
  prefix: string;
  options: { key: K; label: string }[];
  selected: ReadonlySet<K>;
  onToggle: (key: K) => void;
}) {
  return (
    <fieldset className="mb-3">
      <legend className="form-label fs-6 fw-bold">{props.legend}</legend>
      {props.options.map((option) => (
        <div className="form-check" key={option.key}>
          <input
            className="form-check-input"
            type="checkbox"
            id={props.prefix + option.key}
            checked={props.selected.has(option.key)}
            onChange={() => props.onToggle(option.key)}
          />
          <label className="form-check-label" htmlFor={props.prefix + option.key}>
            {option.label}
          </label>
        </div>
      ))}
    </fieldset>
  );
}

// Restituisce un nuovo insieme con l'elemento aggiunto, o tolto se c'era gia'.
export function toggled<K>(set: ReadonlySet<K>, key: K): Set<K> {
  const copy = new Set(set);
  if (!copy.delete(key)) {
    copy.add(key);
  }
  return copy;
}
