import { useState } from 'react';
import { profile } from '../data.js';
import { useActiveSection } from '../hooks/useUi.js';

const LABELS = {
  about: 'About',
  skills: 'Skills',
  projects: 'Projects',
  activity: 'Activity',
  contact: 'Contact',
};

export default function Nav({ sections, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sections);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a className="brand" href="#top" aria-label="Back to top">
          <span className="brand-mark">{profile.initials}</span>
          <span className="brand-name">{profile.name}</span>
        </a>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {sections.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? 'active' : ''}
              aria-current={active === id ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              {LABELS[id]}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title="Toggle theme"
          >
            {theme === 'light' ? '\u263E' : '\u2600'}
          </button>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? '\u2715' : '\u2630'}
          </button>
        </div>
      </div>
    </header>
  );
}
