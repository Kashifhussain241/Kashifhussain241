// ---------------------------------------------------------------
// Edit this file to update your portfolio. Nothing else needs to change.
// Leave a value as '' to hide it. Never add links or details that are not real.
// ---------------------------------------------------------------

const icon = (path) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}`;

export const profile = {
  name: 'Kashif Hussain',
  initials: 'KH',
  title: 'Full-Stack Developer',
  subtitle: 'Software Engineering Graduate',
  location: 'Islamabad, Pakistan',
  education: 'BS Software Engineering, Iqra University, Islamabad',
  intro:
    'I build modern web applications, backend systems, REST APIs and database-driven software. I enjoy turning real requirements into clean, maintainable solutions, from the React interface to the ASP.NET Core API and the SQL Server database behind it.',
  github: 'Kashifhussain241',
  linkedin: 'https://www.linkedin.com/in/kashif-hussain-8b131a299/',
  email: '', // add your professional email, e.g. 'name@example.com'
  resume: '', // add a link or a file path such as './Kashif-Hussain-CV.pdf'
  openToWork: 'Open to junior and entry-level full-stack roles, including remote opportunities.',
};

export const skills = [
  {
    group: 'Frontend',
    items: [
      { name: 'HTML5', icon: icon('html5/html5-original.svg') },
      { name: 'CSS3', icon: icon('css3/css3-original.svg') },
      { name: 'JavaScript', icon: icon('javascript/javascript-original.svg') },
      { name: 'React', icon: icon('react/react-original.svg') },
      { name: 'Bootstrap', icon: icon('bootstrap/bootstrap-original.svg') },
    ],
  },
  {
    group: 'Backend',
    items: [
      { name: 'C#', icon: icon('csharp/csharp-original.svg') },
      { name: '.NET', icon: icon('dotnetcore/dotnetcore-original.svg') },
      { name: 'Node.js', icon: icon('nodejs/nodejs-original.svg') },
      { name: 'Python', icon: icon('python/python-original.svg') },
    ],
  },
  {
    group: 'Database',
    items: [
      { name: 'MySQL', icon: icon('mysql/mysql-original.svg') },
      { name: 'SQL Server', icon: icon('microsoftsqlserver/microsoftsqlserver-plain.svg') },
    ],
  },
  {
    group: 'Tools',
    items: [
      { name: 'Git', icon: icon('git/git-original.svg') },
      { name: 'GitHub', icon: icon('github/github-original.svg'), invertInDark: true },
      { name: 'VS Code', icon: icon('vscode/vscode-original.svg') },
      { name: 'Visual Studio', icon: icon('visualstudio/visualstudio-plain.svg') },
      { name: 'Postman', icon: icon('postman/postman-original.svg') },
    ],
  },
];

export const learning = [
  'Advanced React.js',
  'ASP.NET Core Web API',
  'Authentication and Authorization',
  'Entity Framework Core',
  'SQL Server',
  'Backend Architecture',
  'Clean Code and Software Design',
];

// image: put real screenshots in public/screenshots (1600 x 900 PNG).
// repo / live: paste the real URL, or leave '' to hide the button.
export const projects = [
  {
    title: 'TJ Sports Complex',
    description: 'Sports facility management with tournament and membership features.',
    image: 'screenshots/tj-sports-complex.png',
    tech: [
      { name: 'React', icon: icon('react/react-original.svg') },
      { name: 'ASP.NET Core', icon: icon('csharp/csharp-original.svg') },
      { name: '.NET 8', icon: icon('dotnetcore/dotnetcore-original.svg') },
      { name: 'SQL Server', icon: icon('microsoftsqlserver/microsoftsqlserver-plain.svg') },
    ],
    repo: '',
    live: '',
  },
  {
    title: 'DriverDoc',
    description: 'Vehicle maintenance management built on a REST API.',
    image: 'screenshots/driverdoc.png',
    tech: [
      { name: 'React', icon: icon('react/react-original.svg') },
      { name: 'ASP.NET Core Web API', icon: icon('dotnetcore/dotnetcore-original.svg') },
      { name: 'SQL Server', icon: icon('microsoftsqlserver/microsoftsqlserver-plain.svg') },
    ],
    repo: '',
    live: '',
  },
  {
    title: 'Personal Developer Portfolio',
    description: 'Responsive portfolio showcasing my projects and contact details.',
    image: 'screenshots/portfolio.png',
    tech: [
      { name: 'React', icon: icon('react/react-original.svg') },
      { name: 'JavaScript', icon: icon('javascript/javascript-original.svg') },
      { name: 'HTML5', icon: icon('html5/html5-original.svg') },
      { name: 'CSS3', icon: icon('css3/css3-original.svg') },
    ],
    repo: '',
    live: '',
  },
];
