import { profile } from '../data.js';

const base = import.meta.env.BASE_URL;

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="container">
        <p className="eyebrow">{profile.subtitle}</p>
        <h1 className="hero-title">{profile.name}</h1>
        <p className="hero-role">{profile.title}</p>
        <p className="hero-intro">{profile.intro}</p>

        <div className="hero-actions">
          <a className="btn btn-primary" href="#projects">View projects</a>
          <a className="btn" href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          {profile.resume && (
            <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
          )}
        </div>

        <figure className="hero-visual">
          <img
            src={`${base}banner.png`}
            alt="Developer workspace with a laptop showing code, surrounded by the technology logos React.js, C#, .NET, Python, SQL Server and VS Code"
            width="2048"
            height="768"
            loading="eager"
          />
        </figure>
      </div>
    </section>
  );
}
