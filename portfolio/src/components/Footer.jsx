import { profile } from '../data.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>&copy; {new Date().getFullYear()} {profile.name}</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
