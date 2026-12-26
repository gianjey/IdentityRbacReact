import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { ApiError, apiErrors, nextSort } from './api';
import type { ListQuery, Paged } from './models';

// Stato di un elenco con ricerca, ordinamento per colonna e paginazione.
// Le righe arrivano dal server gia' filtrate, ordinate e tagliate alla pagina richiesta.
export function useList<T>(loader: (query: ListQuery) => Promise<Paged<T>>) {
  const [query, setQuery] = useState<ListQuery>({ sort: '', search: '', page: 1 });
  const [data, setData] = useState<Paged<T> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    loader(query).then(
      (result) => {
        if (alive) {
          setData(result);
          setErrors([]);
        }
      },
      (error: unknown) => {
        if (alive) {
          setErrors(apiErrors(error));
        }
      },
    );
    return () => {
      alive = false;
    };
  }, [loader, query]);

  return {
    data,
    errors,
    toggleSort: useCallback((column: string) => setQuery((q) => ({ ...q, sort: nextSort(q.sort, column) })), []),
    find: useCallback((text: string) => setQuery((q) => ({ ...q, search: text.trim(), page: 1 })), []),
    go: useCallback((page: number) => setQuery((q) => ({ ...q, page })), []),
  };
}

// Numero nell'indirizzo della pagina (/users/12/edit), oppure null per le pagine "new".
export function useRouteId(): number | null {
  const { id } = useParams();
  return id === undefined ? null : Number(id);
}

// Carica un elemento dal server. "missing" e' vero se non esiste: la pagina mostra allora il 404.
export function useItem<T>(loader: (() => Promise<T>) | null) {
  const [item, setItem] = useState<T | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (loader === null) {
      return;
    }
    let alive = true;
    loader().then(
      (result) => {
        if (alive) {
          setItem(result);
        }
      },
      (error: unknown) => {
        if (alive && error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          setMissing(true);
        }
      },
    );
    return () => {
      alive = false;
    };
    // il caricamento parte una volta sola per pagina
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { item, missing };
}

export function useTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
