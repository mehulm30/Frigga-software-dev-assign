import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { initials } from '../../utils/format.js';
import Icon from '../ui/Icon.jsx';
import Logo from '../ui/Logo.jsx';

/** Top bar with the logo and a user menu (avatar → name, email, log out). */
export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the menu on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Logo />

        <div className="user-menu" ref={menuRef}>
          <button
            className="user-trigger"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <span className="avatar">{initials(user.name)}</span>
            <span className="user-name">{user.name}</span>
          </button>

          {open && (
            <div className="menu" role="menu">
              <div className="menu-header">
                <div className="menu-name">{user.name}</div>
                <div className="muted small">{user.email}</div>
              </div>
              <button className="menu-item" role="menuitem" onClick={logout}>
                <Icon name="logout" size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
