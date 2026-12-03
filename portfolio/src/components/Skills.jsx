import Section from './Section.jsx';
import { skills } from '../data.js';

export default function Skills() {
  return (
    <Section id="skills" eyebrow="Technology stack" title="Tools I work with">
      <div className="skills-grid">
        {skills.map((group) => (
          <div className="card" key={group.group}>
            <h3 className="card-title">{group.group}</h3>
            <ul className="icon-list">
              {group.items.map((item) => (
                <li key={item.name}>
                  <img
                    className={item.invertInDark ? 'invert-dark' : undefined}
                    src={item.icon}
                    alt=""
                    width="44"
                    height="44"
                    loading="lazy"
                  />
                  <span>{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
