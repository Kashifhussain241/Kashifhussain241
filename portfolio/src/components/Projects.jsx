import { useState } from 'react';
import Section from './Section.jsx';
import { projects } from '../data.js';

const base = import.meta.env.BASE_URL;

function Shot({ src, title }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className="shot shot-missing">Screenshot coming soon</div>;
  }
  return (
    <img
      className="shot"
      src={`${base}${src}`}
      alt={`${title} application screenshot`}
      width="1600"
      height="900"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function Projects() {
  return (
    <Section id="projects" eyebrow="Featured projects" title="Selected work">
      <div className="projects-grid">
        {projects.map((p) => (
          <article className="card project" key={p.title}>
            <Shot src={p.image} title={p.title} />
            <div className="project-body">
              <h3 className="card-title">{p.title}</h3>
              <p className="muted">{p.description}</p>
              <ul className="tech-row" aria-label={`${p.title} technologies`}>
                {p.tech.map((t) => (
                  <li key={t.name} title={t.name}>
                    <img src={t.icon} alt={t.name} width="30" height="30" loading="lazy" />
                  </li>
                ))}
              </ul>
              <div className="links">
                {p.repo && (
                  <a className="btn btn-sm" href={p.repo} target="_blank" rel="noreferrer">Repository</a>
                )}
                {p.live && (
                  <a className="btn btn-sm btn-primary" href={p.live} target="_blank" rel="noreferrer">Live demo</a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
