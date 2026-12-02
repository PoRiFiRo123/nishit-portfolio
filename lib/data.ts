// Everything the site says lives here. Edit this file to change projects, career or links.

export const SITE = {
  name: 'Nishit Kirani',
  fullName: 'Nishit Raghunandan Kirani',
  role: 'Software developer',
  city: 'Bengaluru',
  github: 'https://github.com/PoRiFiRo123',
  linkedin: 'https://www.linkedin.com/in/nishitrk',
  // Form service address (Formspree, Web3Forms, Getform...). Set NEXT_PUBLIC_FORM_ENDPOINT on Vercel.
  // Without it, the order slip composes a LinkedIn message instead.
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || '',
};

export type Shots =
  | { kind: 'phones' }
  | { kind: 'browser'; url: string; views: { src: string; label: string; alt: string }[] }
  | { kind: 'terminal'; lines: string[] }
  | { kind: 'none' };

export type ModeId = 'urban' | 'rain' | 'tour' | 'rally';

// The bike's four ride modes, used as project categories. Each has its own cluster colour.
export const MODES: { id: ModeId; name: string; what: string; color: string }[] = [
  { id: 'urban', name: 'Urban', what: 'Web apps', color: '#3ea6ff' },
  { id: 'rain', name: 'Rain', what: 'AI and data', color: '#2fd0c0' },
  { id: 'tour', name: 'Tour', what: 'Phone apps', color: '#8be36b' },
  { id: 'rally', name: 'Rally', what: 'Hardware', color: '#ff8a1f' },
];

export type Project = {
  slug: string;
  mode: ModeId;
  year?: string; // optional, shown on the trip log when set
  part: string;
  name: string;
  family: string; // what kind of part it is
  oneLiner: string;
  summary: string;
  status: string;
  repo?: string;
  stack: string[];
  features: string[];
  applications: string[];
  pins: { name: string; fn: string }[];
  blocks: string[]; // block diagram, left to right
  shots: Shots;
};

export const PROJECTS: Project[] = [
  {
    slug: 'paisa-pulse',
    mode: 'tour',
    part: 'NRK-11',
    name: 'Paisa Pulse',
    family: 'Money tracker, iPhone and Android',
    oneLiner: 'A free, private money tracker built for India.',
    summary:
      'Two native apps, one product: SwiftUI on iPhone and Jetpack Compose on Android. Rupees in lakh and crore, UPI, salary-day months, card bills and splits with friends. Everything stays on the phone.',
    status: 'Released',
    repo: 'https://github.com/PoRiFiRo123/paisa-pulse',
    stack: ['Swift', 'SwiftUI', 'Kotlin', 'Jetpack Compose', 'GitHub Actions'],
    features: [
      'Quick Add keypad with a built-in calculator, payee memory and templates',
      'Reads a shared payment screenshot from GPay, PhonePe or Paytm on the phone',
      'Statement import from Axis, Bank of Baroda, HDFC, ICICI and SBI, with undo',
      'Budgets, subscriptions, a month-end forecast and a credit card cycle view',
      'Trips with forex cards, splits with friends and UPI request links',
      'Backups that move between iPhone and Android, encrypted with your password',
    ],
    applications: ['People in India tracking daily UPI and card spending', 'Friends splitting trips and bills'],
    pins: [
      { name: 'UI.IOS', fn: 'SwiftUI app with a floating glass tab bar, widgets and Siri Shortcuts' },
      { name: 'UI.AND', fn: 'Jetpack Compose app with a Quick Settings tile and voice entry' },
      { name: 'STORE', fn: 'On-device storage; no account, no server, no tracking' },
      { name: 'BACKUP', fn: 'Portable backup file, optionally password-encrypted' },
      { name: 'CI', fn: 'GitHub Actions builds both apps and captures the screenshots' },
    ],
    blocks: ['Your phone', 'Quick Add / import', 'On-device store', 'Insights and budgets'],
    shots: { kind: 'phones' },
  },
  {
    slug: 'prodoscore',
    mode: 'urban',
    part: 'NRK-12',
    name: 'Prodoscore',
    family: 'Hackathon judging system',
    oneLiner: 'Open-source judging, scoring and public voting for hackathons.',
    summary:
      'Built for Prodathon, the hackathon run by the Event Management Committee at BNM Institute of Technology, to replace paper score sheets and spreadsheets. Teams check in, judges score by room, the audience votes and organisers watch results arrive live.',
    status: 'Open source',
    repo: 'https://github.com/PoRiFiRo123/prodoscore',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase'],
    features: [
      'Tracks, rooms, teams and judging criteria set up by organisers',
      'Team check-in with per-team links and QR codes',
      'Judges score each criterion from a "now presenting" view',
      'Public voting page and a live public leaderboard',
      'Finalisation that locks scores, plus an audit log of changes',
      'Bulk email to teams with personalised variables',
    ],
    applications: ['College and community hackathons', 'Any event judged by several panels at once'],
    pins: [
      { name: 'ADMIN', fn: 'Dashboard for tracks, rooms, teams, judges and analytics' },
      { name: 'JUDGE', fn: 'Scoring view, feedback snippets and a tie-breaker assistant' },
      { name: 'VOTE', fn: 'Public voting links per team' },
      { name: 'DB', fn: 'Supabase Postgres with auth and row-level security' },
      { name: 'MAIL', fn: 'Edge Functions and Resend for team emails' },
    ],
    blocks: ['Check-in', 'Judges score', 'Audience votes', 'Live leaderboard'],
    shots: {
      kind: 'browser',
      url: 'prodathon · judging',
      views: [
        { src: '/shots/prodo-home.webp', label: 'Home', alt: 'Prodathon judging system home page' },
        { src: '/shots/prodo-auth.webp', label: 'Sign in', alt: 'Prodathon sign-in for judges and admins' },
      ],
    },
  },
  {
    slug: 'gitread',
    mode: 'urban',
    part: 'NRK-13',
    name: 'GitRead',
    family: 'AI README generator',
    oneLiner: 'Turns a GitHub or GitLab repository into a full README.',
    summary:
      'Paste a repository link and GitRead reads its structure and code, drafts the README, then lets you edit it beside a live preview and download the file.',
    status: 'Web app',
    repo: 'https://github.com/PoRiFiRo123/gitread',
    stack: ['React', 'TypeScript', 'Vite', 'shadcn/ui', 'TanStack Query'],
    features: [
      'Generates README content from the repository structure and code',
      'Markdown editor with split view and live preview',
      'Download as a .md file or copy to the clipboard',
      'Project description, features and licence fields you can fill in',
    ],
    applications: ['Developers shipping side projects', 'Open-source maintainers'],
    pins: [
      { name: 'IN', fn: 'Public GitHub or GitLab repository link' },
      { name: 'READ', fn: 'Repository structure and source files' },
      { name: 'GEN', fn: 'AI drafting of the README sections' },
      { name: 'EDIT', fn: 'Markdown editor with split live preview' },
      { name: 'OUT', fn: 'README.md download or copy' },
    ],
    blocks: ['Repo link', 'Read the code', 'Draft with AI', 'Edit and download'],
    shots: {
      kind: 'browser',
      url: 'gitread · README generator',
      views: [
        { src: '/shots/gitread-home.webp', label: 'Home', alt: 'GitRead home page with the repository link field' },
        { src: '/shots/gitread-editor.webp', label: 'Editor', alt: 'GitRead README editor with split preview' },
      ],
    },
  },
  {
    slug: 'riflesim',
    mode: 'rally',
    part: 'NRK-14',
    name: 'RifleSim',
    family: 'IoT rifle training simulator',
    oneLiner: 'The web front end of an IoT rifle-firing simulator for cadets.',
    summary:
      'Shows every shot on a live target, scores each training session and tracks how each cadet improves over time.',
    status: 'Prototype',
    repo: 'https://github.com/PoRiFiRo123/rifle_simulator',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    features: [
      'Live shot visualisation on a target',
      'Session score and accuracy per cadet',
      'Upload page for session data',
      'Cadet list and analytics views',
    ],
    applications: ['Cadet and marksmanship training'],
    pins: [
      { name: 'SENSE', fn: 'Shot data from the simulator hardware' },
      { name: 'VIEW', fn: 'Target with each shot plotted' },
      { name: 'SCORE', fn: 'Session score, accuracy and trend' },
      { name: 'CADET', fn: 'Per-cadet history and analytics' },
    ],
    blocks: ['Simulator', 'Shot data', 'Dashboard', 'Cadet history'],
    shots: {
      kind: 'browser',
      url: 'riflesim · training',
      views: [
        { src: '/shots/rifle-home.webp', label: 'Home', alt: 'RifleSim home page' },
        { src: '/shots/rifle-dash.webp', label: 'Dashboard', alt: 'RifleSim training dashboard with the shot target' },
      ],
    },
  },
  {
    slug: 'f1-predictor',
    mode: 'rain',
    part: 'NRK-15',
    name: 'F1 Race Predictor',
    family: 'Machine learning model',
    oneLiner: 'Predicts where a Formula 1 driver finishes a race.',
    summary:
      'A model trained on real race data from the FastF1 API, with a Streamlit dashboard: pick a year, a circuit and a driver to get a predicted finishing position, plus recent finishes and circuit history.',
    status: 'Streamlit app',
    repo: 'https://github.com/PoRiFiRo123/f1_race_predictor',
    stack: ['Python', 'FastF1', 'scikit-learn', 'Streamlit'],
    features: [
      'Predicted finishing position from year, circuit and driver',
      'Last three race finishes for any current driver',
      'Win history of a circuit over the last ten years',
      'A GIF reaction for each predicted result',
    ],
    applications: ['F1 fans', 'Learning applied machine learning on real data'],
    pins: [
      { name: 'DATA', fn: 'FastF1 race sessions from previous seasons' },
      { name: 'FEAT', fn: 'Driver form and circuit history features' },
      { name: 'MODEL', fn: 'Finishing-position model' },
      { name: 'UI', fn: 'Streamlit dashboard' },
    ],
    blocks: ['FastF1 data', 'Features', 'Model', 'Dashboard'],
    shots: {
      kind: 'terminal',
      lines: ['$ streamlit run streamlit_app.py', '✓ Load race data from FastF1', '✓ Last three finishes per driver', '✓ Circuit wins, ten seasons', '✓ Load the finishing model', '', 'Input   year, circuit, driver', 'Output  finishing position', '', '● Dashboard ready  localhost:8501'],
    },
  },
  {
    slug: 'home-lab',
    mode: 'rally',
    part: 'NRK-16',
    name: 'Home lab',
    family: 'Hardware and self-hosting',
    oneLiner: 'Things built for the house, the TV and the bike.',
    summary:
      'A Raspberry Pi 4 photo frame and dashboard in the style of a Nest Hub, a Jellyfin media server, an NSE trading plugin that ran on the Pi, Free My TV on an LG webOS monitor, MotoPlay for the bike and an Oracle Cloud server.',
    status: 'Ongoing',
    stack: ['Raspberry Pi', 'Linux', 'Kotlin', 'Jellyfin', 'webOS', 'Oracle Cloud'],
    features: [
      'Frame: a wall-mounted Pi 4 showing a Google Photos album, a morning briefing and a night mode',
      'Media server: Jellyfin on a Pi 4 for the whole house',
      'MotoPlay: CarPlay and Android Auto on a phone mounted on the bike, driven by the handlebar buttons',
      'Free My TV: an ad-free home screen for an LG webOS ultrawide monitor',
      'Trading plugin: an NSE intraday assistant that ran on the Pi, now paused',
      'Cloud: an Oracle Cloud Always Free server in Hyderabad',
    ],
    applications: ['A smarter home, TV and bike without buying new hardware'],
    pins: [
      { name: 'FRAME', fn: 'Pi 4, Waveshare display, 3D-printed enclosure' },
      { name: 'MEDIA', fn: 'Jellyfin on a Pi 4' },
      { name: 'BIKE', fn: 'MotoPlay app reading the RTX handlebar buttons' },
      { name: 'TV', fn: 'Free My TV build for webOS' },
      { name: 'CLOUD', fn: 'Oracle Cloud Always Free Arm server' },
    ],
    blocks: ['Raspberry Pi 4', 'Frame and media', 'TV and bike', 'Cloud'],
    shots: { kind: 'none' },
  },
  {
    slug: 'terminal-site',
    mode: 'urban',
    part: 'NRK-10',
    name: 'Terminal site',
    family: 'The previous version of this site',
    oneLiner: 'The old portfolio was a command line.',
    summary:
      'Type help, projects or experience; an admin panel edits every section, stored in Supabase. This site keeps a working terminal at the bench in its memory.',
    status: 'Retired',
    repo: 'https://github.com/PoRiFiRo123/nishit_cli',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    features: ['Commands with Tab completion and history', 'Admin panel for every section', 'An avatar assistant with easter eggs'],
    applications: ['Developers who would rather type than click'],
    pins: [
      { name: 'TTY', fn: 'Command input with history and completion' },
      { name: 'CMS', fn: 'Admin panel backed by Supabase' },
      { name: 'BOT', fn: 'Avatar assistant' },
    ],
    blocks: ['Command', 'Parser', 'Supabase', 'Output'],
    shots: {
      kind: 'browser',
      url: 'nishit_cli · portfolio',
      views: [{ src: '/shots/cli-home.webp', label: 'Home', alt: 'The terminal-style portfolio with its command buttons' }],
    },
  },
];

// Career and education, oldest first. Fill in `when` as you like: 'Aug 2020 – Jul 2024', 'Oct 2026', 'Now'.
export const CAREER: { rev: string; when: string; role: string; org: string; what: string; tags: string[]; now?: boolean; pending?: string }[] = [
  { rev: 'A', when: '', role: 'B.E. in Artificial Intelligence and Machine Learning', org: 'BNMIT, Bengaluru', what: 'Degree in AI and ML, graduated with a GPA of 8.3.', tags: ['Python', 'Machine learning'] },
  { rev: 'B', when: '', role: 'Built Prodoscore for Prodathon', org: 'Event Management Committee, BNMIT', what: 'Replaced paper score sheets with live judging, audience voting and a leaderboard for the college hackathon.', tags: ['React', 'Supabase'] },
  { rev: 'C', when: '', role: 'Marketing, HR and operations', org: 'Acestes Training Centre, Singapore', what: 'Marketing, hiring and course operations for a Singapore security training provider, plus public-tender reviews.', tags: ['Marketing', 'HR'] },
  { rev: 'D', when: '', role: 'WSDIP in Human Resources', org: 'Institute of Technical Education, Singapore', what: 'Work-study diploma in human resources.', tags: ['HR'] },
  { rev: 'E', when: 'Oct 2026', role: 'Infrastructure Specialist', org: 'Kyndryl', what: 'Infrastructure work at Kyndryl.', tags: ['Infrastructure'] },
  { rev: 'F', when: 'Now', role: 'Role at Boomi', org: 'Boomi', what: 'Working at Boomi, the integration platform company.', tags: ['Integration'], now: true, pending: 'Title to confirm' },
];

export const STOCK = ['Swift', 'SwiftUI', 'Kotlin', 'Jetpack Compose', 'React', 'TypeScript', 'Next.js', 'Python', 'Streamlit', 'Supabase', 'Raspberry Pi', 'Linux', 'Jellyfin', 'webOS', 'Vercel', 'GitHub Actions'];
