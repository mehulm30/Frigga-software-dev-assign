import Icon from './Icon.jsx';

export default function Logo({ inverted = false }) {
  return (
    <span className={`logo ${inverted ? 'logo-inverted' : ''}`}>
      <span className="logo-mark">
        <Icon name="briefcase" size={16} />
      </span>
      <span className="logo-text">ApplyTrack</span>
    </span>
  );
}
