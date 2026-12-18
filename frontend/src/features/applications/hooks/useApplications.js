import { useCallback, useEffect, useState } from 'react';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue.js';
import { applicationsApi } from '../applicationsApi.js';
import { PAGE_SIZE } from '../constants.js';

const INITIAL_FILTERS = { status: '', search: '', sort: 'updated' };

/**
 * All data and actions for the dashboard: filters, pagination,
 * the current page of applications, stats, and create/update/delete.
 * Keeps DashboardPage focused on layout.
 *
 * Actions throw on failure so the page can decide how to report it (toasts).
 */
export function useApplications() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(filters.search.trim());

  const [list, setList] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Bumping this number re-runs the fetch effect after a create/update/delete.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Changing any filter goes back to page 1.
  const updateFilter = useCallback((name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters((f) => ({ ...INITIAL_FILTERS, sort: f.sort }));
    setPage(1);
  }, []);

  useEffect(() => {
    // Ignore responses from an older request if the filters changed meanwhile.
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      applicationsApi.list({
        status: filters.status,
        search: debouncedSearch,
        sort: filters.sort,
        page,
        limit: PAGE_SIZE,
      }),
      applicationsApi.stats(),
    ])
      .then(([listRes, statsRes]) => {
        if (cancelled) return;
        // If deleting the last item on a page leaves it empty, step back a page.
        if (listRes.items.length === 0 && page > 1) {
          setPage((p) => p - 1);
          return;
        }
        setList(listRes);
        setStats(statsRes);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [filters.status, filters.sort, debouncedSearch, page, reloadKey]);

  /** Create (no id) or update (with id). */
  const save = useCallback(
    async (values, id) => {
      const saved = id
        ? await applicationsApi.update(id, values)
        : await applicationsApi.create(values);
      reload();
      return saved;
    },
    [reload],
  );

  /** Optimistic: the badge changes instantly, then the server confirms (or we reload). */
  const changeStatus = useCallback(
    async (id, status) => {
      setList((l) => l && { ...l, items: l.items.map((a) => (a.id === id ? { ...a, status } : a)) });
      try {
        await applicationsApi.update(id, { status });
      } finally {
        // Refresh in both cases: stats change on success, and failures need the old value back.
        reload();
      }
    },
    [reload],
  );

  const remove = useCallback(
    async (id) => {
      await applicationsApi.remove(id);
      reload();
    },
    [reload],
  );

  return {
    filters,
    updateFilter,
    clearFilters,
    hasFilters: Boolean(filters.status || debouncedSearch),
    page,
    setPage,
    list,
    stats,
    loading,
    error,
    reload,
    save,
    changeStatus,
    remove,
  };
}
