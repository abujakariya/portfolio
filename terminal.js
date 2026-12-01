// ============================================================
//  JAKARIYA PORTFOLIO — TERMINAL EMULATOR
// ============================================================

const terminalBody = document.getElementById('terminalBody');
const termInput    = document.getElementById('termInput');
const history      = [];
let histIndex      = -1;

// ---- DATA ----
const data = {
  name:      "Md. Abu Jakariya",
  title:     "IT Professional | Frontend Developer | MERN Stack | Cyber Security Analyst",
  phone:     "+880 1773-729997",
  email:     "abujakariyacse@gmail.com",
  present:   "Zigatola, Dhanmondi, Dhaka",
  home:      "Naogaon Sadar, Naogaon",
  education: "Diploma in CST — Institute of Information Technology, Bogura (Semester 8th)",
  linkedin:  "linkedin.com/in/abujakariya",
  github:    "github.com/abujakariya",

  skills: {
    mern: [
      { name: "HTML5",      pct: "80%" },
      { name: "CSS3",       pct: "80%" },
      { name: "JavaScript", pct: "70%" },
      { name: "React.js",   pct: "50%" },
      { name: "Node.js",    pct: "40%" },
      { name: "Express.js", pct: "40%" },
      { name: "MongoDB",    pct: "40%" },
      { name: "Git/GitHub", pct: "60%" },
    ],
    cybersec: [
      "Network Scanning (Nmap, Netdiscover)",
      "Packet Analysis (Wireshark, TCPdump)",
      "Penetration Testing (Metasploit)",
      "Web App Testing (Burp Suite, OWASP ZAP)",
      "Vulnerability Assessment (Nessus, OpenVAS)",
      "Cyber Crime Investigation",
      "OSINT (Maltego, theHarvester, Shodan)",
      "Digital Forensics (Autopsy, FTK, Volatility)",
      "Password Attacks (Hydra, John, Hashcat)",
      "SIEM & Log Analysis (Splunk, ELK)",
      "Kali Linux Administration",
      "Incident Response & CTF Practice",
    ],
    it: [
      "PC Hardware Assembly & Repair",
      "Cisco Router/Switch Configuration",
      "Network Protocols (TCP/IP, DNS, DHCP)",
      "Linux Server Administration",
      "Windows Server & Active Directory",
      "VMware / VirtualBox Virtualization",
      "AWS Cloud Fundamentals",
      "Docker Containers",
      "Microsoft Office Suite (Advanced)",
      "Programming: Python, Java, JavaScript, C",
    ]
  },

  experience: [
    {
      role:    "MERN Full Stack Development (Training)",
      company: "PeopleNTech Limited · Panthapath, Dhaka",
      year:    "1 Oct 2026 – Present",
      tasks: [
        "Ongoing MERN Full Stack Web Development training",
        "Topics: HTML5, CSS3, Bootstrap, JavaScript, React.js, Express.js, Node.js, MongoDB",
        "Building full-stack web applications and RESTful APIs",
      ]
    },
    {
      role:    "Internship (IT Support & Operations)",
      company: "PeopleNTech Limited",
      year:    "Jul 2026 – Oct 2026",
      tasks: [
        "Technical support and troubleshooting for hardware & software issues",
        "Maintained computer systems, configured networks, installed OS & apps",
        "Ensured smooth IT operations across Windows & Linux environments",
      ]
    },
    {
      role:    "Founder & Director",
      company: "Cyber Surveillance Intelligence",
      year:    "Jun 2026 – Present",
      tasks: [
        "Oversee overall operations and strategic management",
        "Lead cyber operations, cyber surveillance, intelligence & special crime investigations",
        "Supervise operational security, team coordination, and administration",
      ]
    },
    {
      role:    "Cyber Crime Investigator",
      company: "Error Bit",
      year:    "06/07/2025 – 03/03/2026",
      tasks: [
        "Worked on penetration testing, web security, and cyber threats analysis",
        "Vulnerability assessment, security monitoring, and front-end web security",
      ]
    },
    {
      role:    "3 Days Training on Cyber Security Essentials",
      company: "National Cyber Security Agency (NCSA) · ICT Bhaban, Dhaka",
      year:    "2025",
      tasks: [
        "Completed 3-day intensive Cyber Security Essentials training at ICT Bhaban",
      ]
    }
  ],

  certifications: [
    { name: "Information Technology Fundamentals",                org: "IBM SkillsBuild",                       year: "2026-11-30",              tag: "IT Fund" },
    { name: "Junior Cybersecurity Analyst Career Path",          org: "Cisco Networking Academy",             year: "2026-11-02 - 2026-11-12", tag: "CyberSec" },
    { name: "Cybersecurity Foundation Training Program",         org: "National Cyber Security Agency (NCSA)", year: "2026-10-15 - 2026-11-14", tag: "CyberSec" },
    { name: "Full Stack Software Developer Professional",        org: "Itronix Solutions",                     year: "2026-12-01",              tag: "FullStack" },
    { name: "Computer Fundamentals & Use of AI Tools | Batch-50",org: "National Cyber Security Agency (NCSA)", year: "2026-03-25 - 2026-04-26", tag: "IT & AI" },
    { name: "Cyber Security Fundamentals Associate",             org: "OPSWAT Academy",                       year: "2026-11-05 - 2026-11-12", tag: "CyberSec" },
    { name: "Cybersecurity Fundamentals",                         org: "IBM SkillsBuild",                       year: "2026-11-30",              tag: "CyberSec" },
    { name: "Foundational Course (Basic Computer & ICT)-BATCH 10",org: "National Cyber Security Agency (NCSA)",year: "2026-02-01 - 2026-03-01", tag: "Basic ICT" },
    { name: "Advanced Cyber Security",                           org: "National Cyber Security Agency (NCSA)", year: "2025-11-06 - 2025-12-06", tag: "CyberSec" },
    { name: "AI and Cyber Security Fundamentals",                org: "National Cyber Security Agency (NCSA)", year: "2025-10-06 - 2025-12-06", tag: "AI & Sec" },
    { name: "AI Applications & Digital Fact Checking | Batch-85",org: "National Cyber Security Agency (NCSA)", year: "Completed",               tag: "AI & Fact" },
    { name: "Digital Marketing (FB & Google Ads) | Batch-03",    org: "ICT Division / EDGE",                   year: "Completed",               tag: "Marketing" },
    { name: "Intro to CISSP Security Assessment & Operations",   org: "Simplilearn SkillUP",                   year: "2026-11-30",              tag: "CyberSec" },
    { name: "Introduction to Kali Linux Basics",                 org: "Simplilearn SkillUP",                   year: "2026-11-30",              tag: "CyberSec" },
    { name: "Intro to Project Management with ClickUp",          org: "Coursera",                              year: "2026-11-29",              tag: "Mgmt" },
    { name: "3 Days Training on Cyber Security Essentials",      org: "National Cyber Security Agency (NCSA)", year: "2025-11-20",              tag: "CyberSec" },
    { name: "Python Programming",                                org: "National Cyber Security Agency (NCSA)", year: "2026-02-06",              tag: "Python" },
    { name: "Introduction to Cybersecurity",                     org: "Cisco Networking Academy",              year: "2026-11-12",              tag: "CyberSec" },
  ]
};

// ---- COMMANDS ----
const commands = {

  help: () => `
<span class="term-section-head">── COMMANDS ────────────────────────────────────</span>
<span class="term-out-line t-gold">  whoami          </span><span class="term-out-line t-muted">— Identity &amp; roles</span>
<span class="term-out-line t-gold">  about           </span><span class="term-out-line t-muted">— Personal summary &amp; bio</span>
<span class="term-out-line t-gold">  info            </span><span class="term-out-line t-muted">— Contact &amp; social links</span>
<span class="term-out-line t-gold">  skills          </span><span class="term-out-line t-muted">— Skills (--mern | --cyber | --it)</span>
<span class="term-out-line t-gold">  experience      </span><span class="term-out-line t-muted">— Work experience &amp; training</span>
<span class="term-out-line t-gold">  certifications  </span><span class="term-out-line t-muted">— Professional certifications</span>
<span class="term-out-line t-gold">  education       </span><span class="term-out-line t-muted">— Education details</span>
<span class="term-out-line t-gold">  projects        </span><span class="term-out-line t-muted">— Core projects</span>
<span class="term-out-line t-gold">  contact         </span><span class="term-out-line t-muted">— Get in touch</span>
<span class="term-out-line t-gold">  root            </span><span class="term-out-line t-muted">— System access info</span>
<span class="term-out-line t-gold">  clear           </span><span class="term-out-line t-muted">— Clear terminal</span>`,

  whoami: () => `
<span class="term-out-line t-green">  ${data.name}</span>
<span class="term-section-head">── ROLES ───────────────────────────────────────</span>
<span class="term-out-line">  <span class="t-gold">[1]</span> IT Professional</span>
<span class="term-out-line">  <span class="t-gold">[2]</span> Frontend Developer</span>
<span class="term-out-line">  <span class="t-gold">[3]</span> MERN Stack Developer</span>
<span class="term-out-line">  <span class="t-gold">[4]</span> Cyber Security Analyst</span>
<span class="term-out-line t-muted">  UID=1337(jakariya) GID=1337(itpro) groups=mern,cybersec,it,frontend</span>`,

  about: () => `
<span class="term-section-head">── ABOUT ───────────────────────────────────────</span>
<span class="term-out-line t-gold">  Name         :</span> ${data.name}
<span class="term-out-line t-gold">  Title        :</span> IT Pro | Frontend Dev | MERN | CyberSec Analyst
<span class="term-out-line t-gold">  Education    :</span> ${data.education}
<span class="term-out-line t-gold">  Present Addr :</span> ${data.present}
<span class="term-out-line t-gold">  Home Addr    :</span> ${data.home}
<span class="term-section-head">── BIO ─────────────────────────────────────────</span>
<span class="term-out-line t-muted">  Motivated IT professional with expertise in networking,</span>
<span class="term-out-line t-muted">  cybersecurity, and MERN stack web development. Currently</span>
<span class="term-out-line t-muted">  pursuing Diploma in CST at IIT Bogura (8th Semester).</span>
<span class="term-out-line t-muted">  Passionate about building secure, scalable digital solutions.</span>`,

  info: () => `
<span class="term-section-head">── CONTACT INFO ────────────────────────────────</span>
<span class="term-out-line t-gold">  Phone        :</span> ${data.phone}
<span class="term-out-line t-gold">  Email        :</span> ${data.email}
<span class="term-out-line t-gold">  Present Addr :</span> ${data.present}
<span class="term-out-line t-gold">  Home Addr    :</span> ${data.home}
<span class="term-out-line t-gold">  LinkedIn     :</span> ${data.linkedin}
<span class="term-out-line t-gold">  GitHub       :</span> ${data.github}`,

  education: () => `
<span class="term-section-head">── EDUCATION ───────────────────────────────────</span>
<span class="term-out-line t-green">  [01] Diploma in Computer Science & Technology</span>
<span class="term-out-line t-gold">       Institute of Information Technology, Bogura</span>
<span class="term-out-line t-muted">       Current Semester: 8th</span>
<span class="term-out-line t-muted">       Status: Ongoing</span>`,

  skills: (flag) => {
    if (flag === '--mern') {
      let out = `\n<span class="term-section-head">── MERN STACK SKILLS ───────────────────────────</span>\n`;
      data.skills.mern.forEach(s => {
        const filled = Math.round(parseInt(s.pct) / 5);
        const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
        out += `<span class="term-out-line"><span class="t-gold">${s.name.padEnd(14)}</span> [<span class="t-green">${bar}</span>] ${s.pct}</span>\n`;
      });
      return out;
    }
    if (flag === '--cyber') {
      let out = `\n<span class="term-section-head">── CYBER SECURITY SKILLS ───────────────────────</span>\n`;
      data.skills.cybersec.forEach(s => {
        out += `<span class="term-out-line">  <span class="t-green">[+]</span> ${s}</span>\n`;
      });
      return out;
    }
    if (flag === '--it') {
      let out = `\n<span class="term-section-head">── IT & COMPUTER SKILLS ────────────────────────</span>\n`;
      data.skills.it.forEach(s => {
        out += `<span class="term-out-line">  <span class="t-blue">[✔]</span> ${s}</span>\n`;
      });
      return out;
    }
    return `
<span class="term-section-head">── SKILLS OVERVIEW (use --mern / --cyber / --it)─</span>
<span class="term-out-line t-gold">  MERN Stack   :</span> HTML, CSS, JS, React, Node, Express, MongoDB, Git
<span class="term-out-line t-gold">  Cyber Sec    :</span> Nmap, Metasploit, Burp Suite, OSINT, Digital Forensics
<span class="term-out-line t-gold">  IT & Systems :</span> Networking, Linux, Windows Server, Cloud, Python, Java, C
<span class="term-out-line t-muted">
  Try: skills --mern | skills --cyber | skills --it</span>`;
  },

  experience: () => {
    let out = `\n<span class="term-section-head">── WORK EXPERIENCE & TRAINING ──────────────────</span>\n`;
    data.experience.forEach((e, i) => {
      out += `\n<span class="term-out-line t-green">  [${i+1}] ${e.role}</span>\n`;
      out += `<span class="term-out-line t-gold">      @ ${e.company} (${e.year})</span>\n`;
      e.tasks.forEach(t => {
        out += `<span class="term-out-line t-muted">      → ${t}</span>\n`;
      });
    });
    return out;
  },

  certifications: () => {
    let out = `\n<span class="term-section-head">── CERTIFICATIONS & TRAINING ───────────────────</span>\n`;
    data.certifications.forEach((c, i) => {
      out += `<span class="term-out-line">  <span class="t-green">[${String(i+1).padStart(2,'0')}]</span> <span class="t-gold">${c.name}</span></span>\n`;
      out += `<span class="term-out-line t-muted">       ${c.org} · ${c.year} · [${c.tag}]</span>\n`;
    });
    return out;
  },

  projects: () => `
<span class="term-section-head">── CORE PROJECTS ───────────────────────────────</span>
<span class="term-out-line t-green">  [01] My Portfolio (Personal) · 2026 – Present</span>
<span class="term-out-line t-muted">       URL: https://abujakariya.github.io/portfolio/</span>
<span class="term-out-line t-muted">       Responsive tech portfolio with Linux terminal &amp; dark cyber theme.</span>

<span class="term-out-line t-green">  [02] Cyber Surveillance Intelligence · 2026 – Present</span>
<span class="term-out-line t-muted">       URL: https://abujakariya.github.io/csi/</span>
<span class="term-out-line t-muted">       Platform for cyber operations, OSINT &amp; digital investigations.</span>

<span class="term-out-line t-green">  [03] Cyber Socheton · 2026 – Present</span>
<span class="term-out-line t-muted">       URL: https://abujakariya.github.io/cybersocheton/</span>
<span class="term-out-line t-muted">       Self-developed Bangladesh Cyber Safety &amp; Awareness Portal built with Next.js, React, Lucide Icons &amp; custom CSS.</span>

<span class="term-out-line t-green">  [04] Error Bit · 2025 – 2026</span>
<span class="term-out-line t-muted">       URL: https://errorbit.net</span>
<span class="term-out-line t-muted">       Front-end design &amp; web security while serving as Cyber Crime Investigator.</span>`,

  contact: () => `
<span class="term-section-head">── CONTACT ─────────────────────────────────────</span>
<span class="term-out-line t-gold">  Phone        :</span> ${data.phone}
<span class="term-out-line t-gold">  Email        :</span> ${data.email}
<span class="term-out-line t-gold">  WhatsApp     :</span> wa.me/8801773729997
<span class="term-out-line t-gold">  Present Addr :</span> ${data.present}
<span class="term-out-line t-gold">  Home Addr    :</span> ${data.home}
<span class="term-out-line t-green">
  → Scroll down or fill the contact form to reach me!</span>`,

  root: () => `
<span class="term-section-head">── ROOT ACCESS ─────────────────────────────────</span>
<span class="term-out-line t-red">  [!] Access requires authentication</span>
<span class="term-out-line t-muted">
  Attempting root access...</span>
<span class="term-out-line">  Checking credentials...</span>
<span class="term-out-line t-green">  [✔] Auth verified — Welcome, operator.</span>
<span class="term-out-line t-gold">
  Mission: Build. Secure. Innovate.</span>
<span class="term-out-line t-muted">  You have full access to Jakariya's skillset.</span>
<span class="term-out-line t-green">  → Type 'help' to explore capabilities.</span>`,

  clear: () => null,
};

// ---- RENDER LINE ----
function renderPromptLine(cmd) {
  const div = document.createElement('div');
  div.className = 'term-line';
  div.innerHTML = `
    <span class="t-prompt">root@jakariya</span><span class="t-sep">:</span><span class="t-path">~</span><span class="t-dollar">#</span>
    <span class="t-cmd"> ${escapeHtml(cmd)}</span>`;
  return div;
}

function renderOutput(html) {
  const div = document.createElement('div');
  div.className = 'term-output';
  div.innerHTML = html;
  return div;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

const aliases = {
  '?': 'help',
  who: 'whoami',
  ab: 'about',
  me: 'info',
  sk: 'skills',
  exp: 'experience',
  cert: 'certifications',
  certs: 'certifications',
  edu: 'education',
  proj: 'projects',
  con: 'contact',
  cls: 'clear'
};

// ---- EXECUTE ----
function execute(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return;

  history.unshift(trimmed);
  histIndex = -1;

  terminalBody.appendChild(renderPromptLine(trimmed));

  const parts = trimmed.split(/\s+/);
  const rawCmd = parts[0].toLowerCase();
  const cmd    = aliases[rawCmd] || rawCmd;
  let flag     = (parts[1] || '').toLowerCase();
  if (flag === 'mern') flag = '--mern';
  if (flag === 'cyber') flag = '--cyber';
  if (flag === 'it') flag = '--it';

  if (cmd === 'clear') {
    setTimeout(() => {
      terminalBody.innerHTML = '';
    }, 80);
    return;
  }

  let output;
  if (commands[cmd]) {
    output = commands[cmd](flag);
  } else {
    output = `<span class="term-out-line t-red">  zsh: command not found: ${escapeHtml(rawCmd)}</span>
<span class="term-out-line t-muted">  Type <span class="t-yellow">'help'</span> for available commands.</span>`;
  }

  if (output) {
    terminalBody.appendChild(renderOutput(output));
  }

  terminalBody.scrollTop = terminalBody.scrollHeight;
}

function runQuickCmd(cmd) {
  execute(cmd);
  termInput.focus();
}

// ---- INPUT EVENTS ----
termInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    execute(termInput.value);
    termInput.value = '';
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (histIndex < history.length - 1) histIndex++;
    termInput.value = history[histIndex] || '';
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (histIndex > 0) histIndex--;
    else { histIndex = -1; termInput.value = ''; return; }
    termInput.value = history[histIndex] || '';
  }
});

// Click anywhere on terminal to focus input
document.getElementById('terminalBody').addEventListener('click', () => termInput.focus());

// Auto-focus on terminal scroll into view
const termObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) termInput.focus();
}, { threshold: 0.5 });
termObs.observe(document.getElementById('terminal-section'));
