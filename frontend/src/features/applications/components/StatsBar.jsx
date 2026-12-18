import Icon from '../../../components/ui/Icon.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { STATUSES, STATUS_META } from '../constants.js';

function StatCard({ label, value, icon, tone, active, onClick, title }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      className={`stat-card tone-${tone} ${active ? 'is-active' : ''} ${onClick ? 'is-clickable' : ''}`}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      title={title}
    >
      <span className="stat-icon">
        <Icon name={icon} size={18} />
      </span>
      <span className="stat-text">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
      </span>
    </Tag>
  );
}

/**
 * Summary cards: total, one per status, and follow-ups due this week.
 * Clicking a status card filters the list by it (click again to clear).
 */
export default function StatsBar({ stats, activeStatus, onSelect }) {
  if (!stats) {
    return (
      <section className="stats-grid" aria-busy="true">
        {Array.from({ length: 7 }, (_, i) => (
          <div className="stat-card" key={i}>
            <Skeleton width={36} height={36} radius={10} />
            <span className="stat-text">
              <Skeleton width={32} height={20} />
              <Skeleton width={64} height={12} />
            </span>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="stats-grid" aria-label="Summary">
      <StatCard
        label="Total"
        value={stats.total}
        icon="briefcase"
        tone="total"
        active={activeStatus === ''}
        onClick={() => onSelect('')}
      />
      {STATUSES.map((status) => (
        <StatCard
          key={status}
          label={STATUS_META[status].label}
          value={stats.byStatus[status]}
          icon={STATUS_META[status].icon}
          tone={status}
          active={activeStatus === status}
          onClick={() => onSelect(activeStatus === status ? '' : status)}
        />
      ))}
      <StatCard
        label="Follow-ups"
        value={stats.upcomingFollowUps}
        icon="bell"
        tone="followup"
        title="Open applications with a follow-up date in the next 7 days"
      />
    </section>
  );
}
