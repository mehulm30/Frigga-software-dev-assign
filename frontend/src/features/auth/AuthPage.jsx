import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert.jsx';
import Field from '../../components/ui/Field.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useAuth } from './AuthContext.jsx';
import { validateAuth } from './validateAuth.js';

const COPY = {
  login: {
    title: 'Welcome back',
    subtitle: 'Log in to pick up where you left off.',
    submit: 'Log in',
    switchText: "Don't have an account?",
    switchLink: { to: '/register', label: 'Sign up' },
  },
  register: {
    title: 'Create your account',
    subtitle: 'Start tracking your job applications in minutes.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: { to: '/login', label: 'Log in' },
  },
};

const HIGHLIGHTS = [
  { icon: 'briefcase', text: 'Every application in one place, from wishlist to offer' },
  { icon: 'bell', text: 'Follow-up dates so no recruiter is left waiting' },
  { icon: 'trophy', text: 'See your pipeline at a glance with live stats' },
];

/** One page for both login and register; `mode` decides which fields and copy to show. */
export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const isRegister = mode === 'register';
  const copy = COPY[mode];
  const [showPassword, setShowPassword] = useState(false);

  const { values, errors, formError, submitting, handleChange, handleSubmit } = useForm({
    initialValues: { name: '', email: '', password: '' },
    validate: (v) => validateAuth(v, mode),
    // On success the GuestOnly route guard redirects to the dashboard.
    submit: (v) => (isRegister ? register(v) : login({ email: v.email, password: v.password })),
  });

  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <Logo inverted />
        <div className="auth-aside-content">
          <h2>Your job hunt, organised.</h2>
          <p>Stop juggling spreadsheets and bookmarks. ApplyTrack keeps every application, status and follow-up in one clean dashboard.</p>
          <ul className="auth-highlights">
            {HIGHLIGHTS.map((h) => (
              <li key={h.icon}>
                <span className="auth-highlight-icon">
                  <Icon name={h.icon} size={16} />
                </span>
                {h.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="auth-aside-footer">Built with MongoDB · Express · React · Node.js</p>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <h1>{copy.title}</h1>
          <p className="muted auth-subtitle">{copy.subtitle}</p>

          <Alert message={formError} />

          {isRegister && (
            <Field
              label="Full name"
              name="name"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              autoComplete="name"
              placeholder="Ada Lovelace"
            />
          )}
          <Field
            label="Email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            hint={isRegister ? 'At least 8 characters' : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            placeholder="••••••••"
            trailing={
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
              </button>
            }
          />

          <button className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? <span className="spinner" aria-hidden="true" /> : null}
            {submitting ? 'Please wait…' : copy.submit}
          </button>

          <p className="auth-switch">
            {copy.switchText} <Link to={copy.switchLink.to}>{copy.switchLink.label}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
