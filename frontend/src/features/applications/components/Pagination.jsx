import Icon from '../../../components/ui/Icon.jsx';

export default function Pagination({ page, limit, total, totalPages, disabled, onChange }) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="muted small">
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{total}</strong>
      </span>
      <div className="pagination-buttons">
        <button
          className="btn btn-sm"
          disabled={disabled || page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <Icon name="chevronLeft" size={16} />
          Previous
        </button>
        <span className="page-indicator">
          {page} / {totalPages}
        </span>
        <button
          className="btn btn-sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </nav>
  );
}
