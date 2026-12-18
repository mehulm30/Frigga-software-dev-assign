import { useState } from 'react';
import Header from '../../components/layout/Header.jsx';
import Alert from '../../components/ui/Alert.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationTable from './components/ApplicationTable.jsx';
import EmptyState from './components/EmptyState.jsx';
import Pagination from './components/Pagination.jsx';
import StatsBar from './components/StatsBar.jsx';
import Toolbar from './components/Toolbar.jsx';
import { STATUS_LABELS } from './constants.js';
import { useApplications } from './hooks/useApplications.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const {
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    setPage,
    list,
    stats,
    loading,
    error,
    reload,
    save,
    changeStatus,
    remove,
  } = useApplications();

  // Form modal: null = closed, {} = add, { application } = edit
  const [editing, setEditing] = useState(null);
  // Application waiting for delete confirmation
  const [deleting, setDeleting] = useState(null);

  const openAdd = () => setEditing({});

  const handleSave = async (values) => {
    const isEdit = Boolean(editing.application);
    const saved = await save(values, editing.application?.id); // errors stay in the form
    setEditing(null);
    toast.success(isEdit ? `Updated ${saved.company}` : `Added ${saved.company}`);
  };

  const handleStatusChange = async (app, status) => {
    try {
      await changeStatus(app.id, status);
      toast.success(`${app.company} moved to ${STATUS_LABELS[status]}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await remove(deleting.id);
      toast.success(`Deleted ${deleting.company}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const hasItems = list?.items.length > 0;
  const firstName = user.name.split(' ')[0];

  return (
    <div className="app-shell">
      <Header />

      <main className="page">
        <div className="page-header">
          <div>
            <h1>
              {greeting()}, {firstName}
            </h1>
            <p className="muted">Here's an overview of your job applications.</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Icon name="plus" size={16} />
            New application
          </button>
        </div>

        <StatsBar stats={stats} activeStatus={filters.status} onSelect={(s) => updateFilter('status', s)} />

        <section className="panel">
          <div className="panel-header">
            <h2>Applications</h2>
            <Toolbar filters={filters} onFilterChange={updateFilter} />
          </div>

          {error && (
            <div className="panel-alert">
              <Alert message={error}>
                <button className="btn btn-sm" onClick={reload}>
                  Retry
                </button>
              </Alert>
            </div>
          )}

          {!list && loading && <TableSkeleton />}

          {hasItems && (
            <div className={loading ? 'is-refreshing' : ''}>
              <ApplicationTable
                items={list.items}
                onEdit={(application) => setEditing({ application })}
                onDelete={setDeleting}
                onStatusChange={handleStatusChange}
              />
              <Pagination
                page={list.page}
                limit={list.limit}
                total={list.total}
                totalPages={list.totalPages}
                disabled={loading}
                onChange={setPage}
              />
            </div>
          )}

          {list && !hasItems && !loading && (
            <EmptyState filtered={hasFilters} onAdd={openAdd} onClearFilters={clearFilters} />
          )}
        </section>
      </main>

      {editing && (
        <ApplicationForm
          application={editing.application}
          onSubmit={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete application?"
          message={`Your application to ${deleting.company} (${deleting.role}) will be permanently deleted. This can't be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
