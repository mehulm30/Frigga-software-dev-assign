import Icon from '../../../components/ui/Icon.jsx';
import { formatDate, isDueOrPast, timeAgo } from '../../../utils/dates.js';
import { colorIndex, initials } from '../../../utils/format.js';
import { CLOSED_STATUSES } from '../constants.js';
import StatusOptions from './StatusOptions.jsx';

function CompanyCell({ app }) {
  return (
    <div className="company-cell">
      <span className={`company-avatar avatar-${colorIndex(app.company)}`}>{initials(app.company)}</span>
      <div className="company-text">
        <div className="company-name">
          {app.company}
          {app.jobUrl && (
            <a
              href={app.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="external-link"
              aria-label={`Open job posting for ${app.company}`}
              title="Open job posting"
            >
              <Icon name="external" size={13} />
            </a>
          )}
        </div>
        <div className="company-meta">
          <span>{app.role}</span>
          {app.location && (
            <span className="company-location">
              <Icon name="mapPin" size={12} />
              {app.location}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ApplicationRow({ app, onEdit, onDelete, onStatusChange }) {
  const followUpDue = !CLOSED_STATUSES.includes(app.status) && isDueOrPast(app.followUpDate);

  return (
    <tr>
      <td data-label="Company">
        <CompanyCell app={app} />
      </td>
      <td data-label="Status">
        {/* Styled as a badge, but still a select for quick status changes. */}
        <select
          className={`status-pill status-${app.status}`}
          value={app.status}
          onChange={(e) => onStatusChange(app, e.target.value)}
          aria-label={`Status for ${app.company}`}
        >
          <StatusOptions />
        </select>
      </td>
      <td data-label="Applied" className="nowrap">
        {formatDate(app.appliedDate)}
      </td>
      <td data-label="Follow-up" className="nowrap">
        {followUpDue ? (
          <span className="due-badge" title="Follow-up due">
            <Icon name="bell" size={12} />
            {formatDate(app.followUpDate)}
          </span>
        ) : (
          formatDate(app.followUpDate)
        )}
      </td>
      <td data-label="Updated" className="nowrap muted" title={new Date(app.updatedAt).toLocaleString()}>
        {timeAgo(app.updatedAt)}
      </td>
      <td className="row-actions">
        <button className="icon-btn" onClick={() => onEdit(app)} aria-label={`Edit ${app.company}`} title="Edit">
          <Icon name="edit" size={16} />
        </button>
        <button
          className="icon-btn icon-btn-danger"
          onClick={() => onDelete(app)}
          aria-label={`Delete ${app.company}`}
          title="Delete"
        >
          <Icon name="trash" size={16} />
        </button>
      </td>
    </tr>
  );
}

export default function ApplicationTable({ items, ...handlers }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Status</th>
            <th>Applied</th>
            <th>Follow-up</th>
            <th>Updated</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((app) => (
            <ApplicationRow key={app.id} app={app} {...handlers} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
