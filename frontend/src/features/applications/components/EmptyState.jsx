import Icon from '../../../components/ui/Icon.jsx';

export default function EmptyState({ filtered, onAdd, onClearFilters }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={filtered ? 'search' : 'inbox'} size={28} />
      </span>
      {filtered ? (
        <>
          <h3>No matching applications</h3>
          <p className="muted">Try a different search term or clear the filters.</p>
          <button className="btn" onClick={onClearFilters}>
            Clear filters
          </button>
        </>
      ) : (
        <>
          <h3>No applications yet</h3>
          <p className="muted">Add the first job you're interested in. You can track it all the way to an offer.</p>
          <button className="btn btn-primary" onClick={onAdd}>
            <Icon name="plus" size={16} />
            Add application
          </button>
        </>
      )}
    </div>
  );
}
