import Icon from '../../../components/ui/Icon.jsx';
import { SORT_LABELS } from '../constants.js';
import StatusOptions from './StatusOptions.jsx';

/** Search box, status filter and sort order. */
export default function Toolbar({ filters, onFilterChange }) {
  const handle = (e) => onFilterChange(e.target.name, e.target.value);

  return (
    <div className="toolbar">
      <div className="search">
        <Icon name="search" size={16} />
        <input
          type="search"
          name="search"
          placeholder="Search by company, role or location"
          value={filters.search}
          onChange={handle}
          aria-label="Search applications"
        />
      </div>
      <div className="toolbar-filters">
        <select name="status" value={filters.status} onChange={handle} aria-label="Filter by status">
          <option value="">All statuses</option>
          <StatusOptions />
        </select>
        <select name="sort" value={filters.sort} onChange={handle} aria-label="Sort by">
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
