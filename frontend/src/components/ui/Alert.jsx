import Icon from './Icon.jsx';

/** Error banner. Renders nothing when there is no message. */
export default function Alert({ message, children }) {
  if (!message) return null;
  return (
    <div className="alert" role="alert">
      <Icon name="alert" size={18} />
      <span className="alert-message">{message}</span>
      {children}
    </div>
  );
}
