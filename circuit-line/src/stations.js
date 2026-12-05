const github = 'https://github.com/vbs-0';
export const email = 'chvbswami@gmail.com';
export { github };

export const stations = [
  {
    id: 'workshop', tab: 'Workshop', title: 'Veerabhadra Swami', role: 'Software engineer / AI & ML',
    summary: 'I build software that handles money, data, and private messages. Take a tour of the systems behind it.',
    figure: 'Software workbench', color: '#2b47a9', paper: '#839fd3',
  },
  {
    id: 'pam', tab: 'PAM', title: 'PAM', role: 'Household finance', figure: 'Transaction sorter',
    summary: 'PAM turns bank, UPI, and card activity into an account of what a household actually spent.',
    color: '#a43553', paper: '#eeb0a5',
    url: 'https://pam.is-cool.dev', repo: github + '/pam',
    stack: ['FastAPI', 'PostgreSQL', 'React', 'Flutter'],
    details: [
      ['Reconcile the transactions', 'Match account transfers, card-bill payments, refunds, and reversals before adding up spending.'],
      ['Explain each category', 'Show the rule, confidence, and override history behind a category, with an append-only audit log.'],
      ['Keep working offline', 'Queue changes in the Android app and PWA, then sync them when the network returns.'],
    ],
    images: [['pam-folio', 'Monthly spending folio', 1200, 1607], ['pam-panel', 'Analyst metrics console', 1440, 900], ['pam-android', 'Android app, dark mode', 540, 1138]],
  },
  {
    id: 'studease', tab: 'StudEase', title: 'StudEase', role: 'Tuition and reconciliation', figure: 'Ledger and scholarship register',
    summary: 'StudEase bills from versioned fee schedules, applies published scholarship rules, and checks each student balance three ways.',
    color: '#20675b', paper: '#91c9a5',
    url: 'https://studease.is-cool.dev', repo: github + '/studease',
    stack: ['FastAPI', 'PostgreSQL', 'React', 'Flutter', 'Docker'],
    details: [
      ['Check balances independently', 'Compare the stated balance with the append-only ledger and with the total from invoices, payments, and refunds.'],
      ['Test the business rules', 'Keep fee and scholarship rules in a framework-independent domain package.'],
      ['Model a larger campus', 'Use seeded synthetic student and payment records to exercise reconciliation and detect labelled anomalies.'],
    ],
    images: [['studease-ledger', 'Student fee ledger', 1440, 810], ['studease-overview', 'Campus finance overview', 1440, 810], ['studease-android', 'StudEase on Android', 1600, 634]],
  },
  {
    id: 'quantumlink', tab: 'QuantumLink', title: 'QuantumLink', role: 'Post-quantum messaging', figure: 'Encrypted message relay',
    summary: 'A research prototype exploring how post-quantum cryptography can protect browser-to-browser messaging.',
    color: '#5e3892', paper: '#b89cd8',
    repo: github + '/QuantumLink-PQC',
    stack: ['Python', 'Flask', 'Socket.IO', 'TensorFlow'],
    details: [
      ['Establish a session', 'Combine post-quantum key encapsulation and signatures with authenticated encryption for chat.'],
      ['Check both directions', 'Exercise the message flow in two browsers, including a Unicode reply.'],
      ['Reject changed messages', 'Test the handling of modified ciphertext, authentication tags, and signatures.'],
    ],
    note: 'B.Tech research prototype. Its checks cover the local demo.',
    images: [['quantumlink-chat', 'Receiving a message', 1440, 684], ['quantumlink-handshake', 'Accepting a handshake', 1299, 813]],
  },
  {
    id: 'side-builds', tab: 'Side builds', title: 'Side builds', role: 'Tools and experiments', figure: 'Tooling bench and test track',
    summary: 'Small projects that make room to try an idea, measure it, or learn what happens below the interface.',
    color: '#875315', paper: '#e7be61',
    projects: [
      ['ClipBridge', 'Share text and screenshots between a PC and Android over local Wi-Fi.', github + '/clipbridge'],
      ['DSA Allocator', 'Assign programming problems and validate submission screenshots with a deep-learning model.', github + '/DSAAllocator'],
      ['RL Car', 'A driving simulation where a world-model agent learns to navigate a course.', github + '/RL'],
      ['Notepad, four ways', 'Compare the footprint of the same Android app written with four stacks.', github + '/notepad-showdown'],
      ['TermADB', 'Run an ADB and Fastboot client directly on an Android phone.', github + '/termadb'],
      ['Predoctor', 'Explore symptom-based food suggestions and a history-aware chat.', github + '/predoctor1.2'],
    ],
    images: [['dsa-screen', 'DSA Allocator assignment screen', 1200, 675]],
  },
  {
    id: 'journey', tab: 'Journey', title: 'Journey', role: 'Experience and education', figure: 'Milestones in engineering',
    summary: 'From electrical and electronics engineering to a B.Tech in AI and machine learning, then full-stack software engineering.',
    color: '#963c4d', paper: '#e8a599',
    details: [
      ['Software Engineer · July 2026–Present', 'Building a Django HR platform for web and Android with multi-tenant recruitment, attendance, payroll, and leave modules.'],
      ['Software Engineer Intern · April–June 2026', 'Worked on features, testing, and deployment for a FastAPI event management system.'],
      ['B.Tech in AI & Machine Learning · 2023–2026', 'Studied at SVEC and built QuantumLink as my major project.'],
      ['Diploma in Electrical & Electronics Engineering · 2017–2022', 'Studied at AKRG.'],
      ['Recognition', '1st place at Algo Phoenix 2025, 3rd place at Hack Wave 1.0, and an NVIDIA DLI certificate in building RAG agents.'],
    ],
  },
  {
    id: 'contact', tab: 'Contact', title: 'Let’s talk', role: 'Contact', figure: 'Outgoing correspondence',
    summary: 'Have a project or engineering role in mind? Send me a note.',
    color: '#216673', paper: '#8bcbd2',
  },
];

export const imagePath = (file) => './exhibits/' + file + '.webp';
