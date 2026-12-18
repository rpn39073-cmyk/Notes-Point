export const STREAMS = [
  'All',
  'B.Tech / Engineering',
  'Class 11–12',
  'Class 9–10',
  'B.Sc / B.Com / BA',
  'Coding & CS',
];

export const SUBJECTS = [
  'All',
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics & Commerce',
  'English & Humanities',
  'General / Lab',
];

export const CONTENT_TYPES = [
  'All',
  'Handwritten Notes',
  'PYQ Paper',
  'E-Book / PDF',
  'Formula Sheet',
  'Lab / Assignment',
  'Video Lecture',
];

export const LANGUAGES = ['All', 'English', 'Hindi', 'Bilingual'];

export const FAQ_ITEMS = [
  {
    q: 'Can anyone upload college or school study content?',
    a: 'Yes! Click "+ Upload Notes" or drop any PDF, image of handwritten notes, PPT, or write a Markdown formula sheet directly in the Upload Studio. It goes live in the Study Library immediately.',
  },
  {
    q: 'What file formats and study types are supported?',
    a: 'You can upload PDFs, PNG/JPG/WebP scans of handwritten notebooks, Word docs, PowerPoint slides, Markdown/Text notes (up to 25 MB), or attach YouTube / lecture links.',
  },
  {
    q: 'Are notes and PYQ papers available in both Hindi and English?',
    a: 'Yes. On Notes Point, contributors can tag materials as English, Hindi (हिंदी), or Bilingual so students can prepare comfortably in their preferred language.',
  },
  {
    q: 'Can students preview PDFs and ask doubts before downloading?',
    a: 'Yes! Every upload includes an online Reader / Preview modal with an embedded PDF & note viewer plus a live Doubts & Discussion thread under each resource.',
  },
  {
    q: 'Is all study material free to access?',
    a: '100% free forever. Our Daily Quiz, PYQ Vault, Formula Sheets, and Handwritten Notes require no subscription or paywall.',
  },
];

export function extractYouTubeId(url = '') {
  const match = String(url).match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function getInitials(name = 'VG') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'VG';
}
