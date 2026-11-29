import scrPam from './assets/scr-pam.webp'
import scrSe from './assets/scr-se.webp'
import scrQl from './assets/scr-ql.webp'
import phPam from './assets/ph-pam.webp'
import phSe from './assets/ph-se.webp'
import gPamHome from './assets/g-pam-home.webp'
import gPamSpend from './assets/g-pam-spend.webp'
import gPamMetrics from './assets/g-pam-metrics.webp'
import gPamMDark from './assets/g-pam-m-dark.webp'
import gSeStudent from './assets/g-se-student.webp'
import gSeDark from './assets/g-se-dark.webp'
import gSePhones from './assets/g-se-phones.webp'
import gQlHandshake from './assets/g-ql-handshake.webp'
import gQlBob from './assets/g-ql-bob.webp'
import gDsa from './assets/g-dsa.webp'
import eagle from './assets/eagle.webp'

export const GH = 'https://github.com/vbs-0'
export const EMAIL = 'chvbswami@gmail.com'
export const TELEGRAM = 'https://t.me/vbs_0'
export { eagle }

export const laptopShots = [scrPam, scrSe, scrQl]
export const phoneShots = [phPam, phSe, null]

export interface Featured {
  id: string
  index: string
  name: string
  kind: string
  pitch: string
  facts: { k: string; v: string }[]
  stack: string[]
  live?: string
  repo: string
  note?: string
}

export const featured: Featured[] = [
  {
    id: 'pam',
    index: '01',
    name: 'PAM',
    kind: 'Household finance · Web, Android, API',
    pitch:
      'Turns a household’s UPI, bank and card transactions into three answers: what did we really spend, what repeats, and are we inside budget.',
    facts: [
      { k: 'True spend', v: 'Own-account transfers, card-bill payments, refunds and UPI reversals are matched and left out. A naive ledger reads 129% too high.' },
      { k: 'Explainable', v: 'Every category carries its rule id, confidence and override history, backed by an append-only audit log.' },
      { k: 'Offline-first', v: 'The Android app and the PWA queue changes and sync when the network returns, with idempotency keys.' },
    ],
    stack: ['FastAPI', 'PostgreSQL', 'React 19', 'Flutter', 'PWA'],
    live: 'https://pam.is-cool.dev',
    repo: `${GH}/pam`,
  },
  {
    id: 'studease',
    index: '02',
    name: 'StudEase',
    kind: 'Tuition, scholarships & reconciliation',
    pitch:
      'Bills students from versioned fee schedules, decides scholarships by published rules and proves every balance three ways.',
    facts: [
      { k: 'Provable balances', v: 'Stated balance = sum of the append-only ledger = invoices − payments + refunds.' },
      { k: 'Tested', v: '318 API, domain and engine tests. Business rules live in a pure domain package with no framework.' },
      { k: 'At scale', v: '10,000 synthetic students and 50,000 payments from a fixed seed, with five labelled anomalies to detect.' },
    ],
    stack: ['FastAPI', 'PostgreSQL', 'React + TS', 'Flutter', 'Docker'],
    live: 'https://studease.is-cool.dev',
    repo: `${GH}/studease`,
  },
  {
    id: 'quantumlink',
    index: '03',
    name: 'QuantumLink',
    kind: 'Post-quantum messaging · B.Tech major project',
    pitch:
      'A research prototype that combines Kyber-512, Dilithium-2 and AES-256-GCM so recorded chats stay unreadable after quantum computers arrive.',
    facts: [
      { k: 'Verified', v: 'Two-way browser messaging passed, including a Unicode reply. 15/15 targeted crypto checks passed.' },
      { k: 'Tamper-proof path', v: 'Modified ciphertext, authentication tags and signatures are rejected.' },
      { k: 'ML in the loop', v: 'A TensorFlow model generates key seeds; it can be loaded or trained fresh locally.' },
    ],
    stack: ['Python', 'Flask', 'Socket.IO', 'kyber-py', 'dilithium-py', 'TensorFlow'],
    repo: `${GH}/QuantumLink-PQC`,
    note: 'Working local demo, not a production security guarantee.',
  },
]

export const gallery = [
  { src: gPamHome, cap: 'PAM · Folio, the monthly overview', w: 1200, h: 1607, tall: true },
  { src: gSePhones, cap: 'StudEase · Android app on a real phone', w: 1600, h: 634 },
  { src: gQlBob, cap: 'QuantumLink · Bob reads Alice’s message', w: 1440, h: 685 },
  { src: gPamMetrics, cap: 'PAM · Analyst metrics console', w: 1440, h: 900 },
  { src: gSeStudent, cap: 'StudEase · Student ledger', w: 1440, h: 810 },
  { src: gQlHandshake, cap: 'QuantumLink · Accepting a handshake', w: 1299, h: 813 },
  { src: gPamMDark, cap: 'PAM · Android, dark', w: 540, h: 1138, tall: true },
  { src: gSeDark, cap: 'StudEase · Overview, dark', w: 1440, h: 810 },
  { src: gPamSpend, cap: 'PAM · Where the money went', w: 1200, h: 1746, tall: true },
]

export interface More { name: string; tag: string; blurb: string; metric?: string; stack: string[]; repo: string; img?: string; span?: 'wide' | 'tall' }
export const more: More[] = [
  { name: 'ClipBridge', tag: 'Rust · Kotlin', blurb: 'Copy on the PC, paste on the phone, and back. Text and screenshots over your own Wi-Fi with AES-256-GCM. No cloud, no server.', metric: '46 KB APK', stack: ['Rust', 'Win32', 'Kotlin', 'UDP/TCP'], repo: `${GH}/clipbridge`, span: 'wide' },
  { name: 'Notepad, four ways', tag: 'Measurement', blurb: 'One small app written in Kotlin, Flutter, Rust + Slint and no_std Rust, to measure what each stack really adds.', metric: '24,741 B smallest APK', stack: ['Kotlin', 'Flutter', 'Rust', 'Slint'], repo: `${GH}/notepad-showdown` },
  { name: 'DSA Allocator', tag: 'Flask · Deep learning', blurb: 'Assigns DSA problems by year, branch and section, and checks submitted screenshots with a deep-learning validator.', stack: ['Flask', 'MySQL', 'Keras'], repo: `${GH}/DSAAllocator`, img: gDsa, span: 'tall' },
  { name: 'AI Bridge MCP', tag: 'Agent tooling', blurb: 'Lets several coding agents on one machine work as a team: a shared board, a patterns file, a usage ledger and a dashboard that can drive them.', stack: ['Node.js', 'MCP', 'PTY'], repo: `${GH}/ai-bridge-mcp` },
  { name: 'TermADB', tag: 'Android · Java', blurb: 'An ADB and Fastboot client that runs on the phone itself. Speaks the ADB wire protocol directly, with no libraries.', stack: ['Java', 'ADB protocol'], repo: `${GH}/termadb` },
  { name: 'TWRP + device tree', tag: 'Redmi 13C 5G · MT6835', blurb: 'Recovery and device trees for the Xiaomi “air” family: dynamic partitions, virtual A/B, boot header v4.', stack: ['AOSP', 'TWRP', 'Makefile'], repo: `${GH}/twrp_xiaomi_air`, span: 'wide' },
  { name: 'Predoctor', tag: 'ML · Health', blurb: 'Predicts how a food affects six menstrual symptoms, with LLM nutrition analysis and a history-aware chat.', stack: ['Flask', 'scikit-learn', 'Groq'], repo: `${GH}/predoctor1.2` },
  { name: 'RL Car', tag: 'Reinforcement learning', blurb: 'A driving simulation where a world-model agent learns to drive, served over Flask with Pygame rendering.', stack: ['JAX', 'Haiku', 'Pygame'], repo: `${GH}/RL`, span: 'wide' },
]

export const toolbox = [
  { group: 'Languages', items: ['Python', 'Java', 'TypeScript', 'Rust', 'Kotlin', 'Dart', 'SQL', 'Shell'] },
  { group: 'Backend', items: ['Django', 'FastAPI', 'Flask', 'Spring Boot', 'PostgreSQL', 'MySQL', 'SQLAlchemy', 'Socket.IO'] },
  { group: 'Front end & mobile', items: ['React', 'Vite', 'Tailwind', 'Flutter', 'Android', 'three.js'] },
  { group: 'ML & AI', items: ['TensorFlow', 'Keras', 'PyTorch', 'scikit-learn', 'Pandas', 'RAG', 'MCP'] },
  { group: 'Security', items: ['Kyber (ML-KEM)', 'Dilithium (ML-DSA)', 'AES-GCM', 'Audit logs'] },
  { group: 'Ops & tools', items: ['Docker', 'GitHub Actions', 'nginx', 'AWS', 'Oracle Cloud', 'Linux'] },
]

export const experience = [
  { when: 'Jul 2026 — Present', role: 'Software Engineer', org: 'Full-time', points: ['Building a Django HRMS that ships as a web app and an Android app, end to end.', 'Multi-tenant modules for recruitment, attendance, payroll, leave and employee self-service.'] },
  { when: 'Apr — Jun 2026', role: 'Software Engineer Intern', org: 'Same team', points: ['Built an event management system on FastAPI: features, tests and deployment.'] },
  { when: '2023 — 2026', role: 'B.Tech, Artificial Intelligence & Machine Learning', org: 'SVEC', points: ['Major project: QuantumLink, a post-quantum secure chat platform.'] },
  { when: '2017 — 2022', role: 'Diploma, Electrical & Electronics Engineering', org: 'AKRG', points: ['Circuits first. It is why I still care what happens below the app.'] },
]

export const honors = [
  { title: '1st place', name: 'Algo Phoenix 2025', detail: 'Algorithm optimization hackathon by BBSC × GFG', tone: 'orange' },
  { title: '3rd place', name: 'Hack Wave 1.0', detail: 'Hackathon', tone: 'sand' },
  { title: 'Certified', name: 'NVIDIA DLI', detail: 'Building RAG Agents with LLMs · Certificate of Competency · May 2025', tone: 'ink' },
  { title: 'Competed', name: 'Hack Overflow 2K24', detail: 'College-level hackathon', tone: 'green' },
] as const
