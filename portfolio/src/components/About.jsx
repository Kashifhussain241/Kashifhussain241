import Section from './Section.jsx';
import { profile, learning } from '../data.js';

export default function About() {
  return (
    <Section id="about" eyebrow="About" title="Building practical software">
      <div className="about-grid">
        <div>
          <p className="lead">{profile.intro}</p>
          <p className="muted">{profile.openToWork}</p>
        </div>
        <dl className="facts">
          <div><dt>Education</dt><dd>{profile.education}</dd></div>
          <div><dt>Location</dt><dd>{profile.location}</dd></div>
          <div><dt>Focus</dt><dd>Web applications, REST APIs and database-driven software</dd></div>
        </dl>
      </div>

      <h3 className="subhead">Currently learning</h3>
      <ul className="chips">
        {learning.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}
