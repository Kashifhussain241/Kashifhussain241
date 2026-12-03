import Section from './Section.jsx';
import { profile } from '../data.js';

export default function Contact() {
  const rows = [
    { label: 'GitHub', value: `github.com/${profile.github}`, href: `https://github.com/${profile.github}` },
    { label: 'LinkedIn', value: 'linkedin.com/in/kashif-hussain', href: profile.linkedin },
  ];
  if (profile.email) rows.push({ label: 'Email', value: profile.email, href: `mailto:${profile.email}` });

  return (
    <Section id="contact" eyebrow="Contact" title="Let's connect">
      <p className="lead">{profile.openToWork}</p>
      <ul className="contact-list">
        {rows.map((r) => (
          <li key={r.label}>
            <a className="card contact-card" href={r.href} target="_blank" rel="noreferrer">
              <span className="contact-label">{r.label}</span>
              <span className="contact-value">{r.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
