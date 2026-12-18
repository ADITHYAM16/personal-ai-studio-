export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const stripHtml = (h = '') => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const wordCount = (h = '') => (stripHtml(h) ? stripHtml(h).split(' ').length : 0);
export const formatDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
export const formatBytes = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);
export const escapeHtml = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const textToHtml = (t = '') => t.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`).join('');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function downloadText(name, text, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

/* ---------- Clearly-labelled MOCK generation (no AI is called) ---------- */
const SECTIONS = {
  'Academic Report': ['Abstract', 'Introduction', 'Methodology', 'Findings', 'Discussion', 'Conclusion'],
  'Project Documentation': ['Overview', 'Goals and Scope', 'Architecture', 'Setup Guide', 'Milestones', 'Risks'],
  'Research Paper Draft': ['Abstract', 'Introduction', 'Related Work', 'Method', 'Results', 'Conclusion'],
  'Business Report': ['Executive Summary', 'Market Context', 'Analysis', 'Recommendations', 'Financial Outlook', 'Next Steps'],
  'Study Notes': ['Key Concepts', 'Definitions', 'Worked Examples', 'Common Mistakes', 'Quick Review', 'Practice Questions'],
  'Technical Documentation': ['Introduction', 'System Requirements', 'Installation', 'Configuration', 'Usage', 'Troubleshooting'],
  'Meeting Notes': ['Attendees', 'Agenda', 'Discussion', 'Decisions', 'Action Items', 'Next Meeting'],
  'General Content': ['Introduction', 'Main Points', 'Details', 'Examples', 'Summary', 'Closing Thoughts']
};
const LINES = [
  (t) => `This section explains how ${t} fits into the wider goals of the work and why it deserves careful attention.`,
  (t) => `Several factors shape ${t}, including available resources, timelines, and the expectations of the people involved.`,
  (t) => `A practical approach to ${t} starts with clear definitions, then moves to measurable steps that can be reviewed regularly.`,
  (t) => `Teams that handle ${t} well tend to document decisions early and revisit them as new information arrives.`
];
export function mockGenerate({ prompt, type = 'General Content', tone = 'Professional', length = 'Medium', language = 'English' }) {
  const topic = (prompt || 'the selected topic').trim().replace(/\.$/, '');
  const count = length.startsWith('Short') ? 3 : length.startsWith('Long') ? 6 : 5;
  const reps = length.startsWith('Short') ? 1 : length.startsWith('Long') ? 3 : 2;
  const body = SECTIONS[type].slice(0, count).map((s) =>
    `<h2>${s}</h2>` + Array.from({ length: reps }, (_, i) => `<p>${LINES[(i + s.length) % LINES.length](topic.toLowerCase())}</p>`).join('')).join('');
  return `<h1>${escapeHtml(type)}: ${escapeHtml(topic.slice(0, 80))}</h1><p><em>Mock generation (${tone} tone, ${language}). Connect the backend to replace this with real AI output.</em></p>${body}`;
}
export function mockSlides({ topic, count = 8, audience = 'General', tone = 'Professional' }) {
  const t = topic || 'Your topic';
  const mids = ['Background', 'The challenge', 'Our approach', 'Key benefits', 'How it works', 'Timeline', 'Risks and mitigation', 'Results so far', 'Budget overview', 'Team and roles'];
  const slides = [{ id: 's0', title: t, bullets: [`Prepared for: ${audience}`, `Tone: ${tone}`, 'Mock outline: replace with AI output later'] }];
  for (let i = 1; i < count - 1; i++) {
    const m = mids[(i - 1) % mids.length];
    slides.push({ id: 's' + i, title: m, bullets: [`Why ${m.toLowerCase()} matters for ${t.toLowerCase()}`, 'One supporting fact or example', 'What the audience should take away'] });
  }
  if (count > 1) slides.push({ id: 'sEnd', title: 'Next steps', bullets: ['Agree on priorities', 'Assign owners and dates', 'Schedule a follow-up review'] });
  return slides;
}
export const mockSummary = (text) => {
  const s = stripHtml(text).split(/(?<=[.!?])\s+/).filter((x) => x.length > 25);
  return s.length ? s.slice(0, 4).map((x) => '• ' + x).join('\n') : 'Not enough text to summarize.';
};
export function mockAnswer(text, q) {
  const words = q.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const sents = stripHtml(text).split(/(?<=[.!?])\s+/);
  const scored = sents.map((s) => [words.filter((w) => s.toLowerCase().includes(w)).length, s]).sort((a, b) => b[0] - a[0]);
  return scored[0] && scored[0][0] > 0 ? `Closest passage in the file: "${scored[0][1]}"` : 'No matching passage found in the extracted text.';
}
