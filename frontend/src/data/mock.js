export const CONTENT_TYPES = ['Academic Report', 'Project Documentation', 'Research Paper Draft', 'Business Report', 'Study Notes', 'Technical Documentation', 'Meeting Notes', 'General Content'];
export const TONES = ['Professional', 'Academic', 'Friendly', 'Persuasive', 'Concise'];
export const LENGTHS = ['Short (~300 words)', 'Medium (~700 words)', 'Long (~1,500 words)'];
export const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Hindi', 'Tamil'];
export const PAGE_SIZES = ['A4', 'Letter', 'Legal', 'A5'];
export const PAGE_PX = { A4: 794, Letter: 816, Legal: 816, A5: 560 };
export const FONTS = ['Calibri', 'Arial', 'Georgia', 'Times New Roman', 'Verdana'];
export const THEMES = ['Professional Corporate', 'Minimal White', 'Modern Gradient', 'Academic', 'Creative', 'Dark Professional'];
export const AUDIENCES = ['General', 'Executives', 'Students', 'Clients', 'Technical team', 'Investors'];
export const TEMPLATE_CATEGORIES = ['Academic', 'Business', 'Professional', 'Research', 'Education', 'Presentations'];
export const SLIDE_THEMES = {
  'Professional Corporate': 'bg-[#1F3A5F] text-white', 'Minimal White': 'bg-white text-[#171923] border border-line',
  'Modern Gradient': 'bg-gradient-to-br from-[#6C63FF] to-[#3BA3F5] text-white', Academic: 'bg-[#F5F1E8] text-[#2B2B2B]',
  Creative: 'bg-[#FFE9D6] text-[#5A2A0B]', 'Dark Professional': 'bg-[#14151B] text-white'
};

const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
export const seedProjects = () => [
  { id: 'p1', type: 'word', title: 'Q3 Business Review', generated: true, updatedAt: ago(0), content: '<h1>Q3 Business Review</h1><h2>Executive Summary</h2><p>Revenue grew 12% quarter over quarter, driven by subscription renewals and two new regional partnerships.</p><h2>Recommendations</h2><ul><li>Expand the partner program in Southeast Asia</li><li>Reduce onboarding time below 7 days</li></ul>' },
  { id: 'p2', type: 'pdf', title: 'Final Year Project Report', generated: true, updatedAt: ago(1), content: '<h1>Smart Attendance System</h1><h2>Abstract</h2><p>This report describes a face-recognition attendance system built for a 200-student campus, covering design, testing, and results.</p>', settings: { size: 'A4', orientation: 'Portrait', margin: 'Normal', header: 'Final Year Project', footer: 'Department of Computer Science', pageNumbers: true } },
  { id: 'p3', type: 'ppt', title: 'Product Launch Pitch', generated: true, updatedAt: ago(2), content: '', theme: 'Modern Gradient', slides: [
    { id: 'a1', title: 'Launching Orbit Planner', bullets: ['A calmer way to plan your week', 'Pitch for the leadership team'] },
    { id: 'a2', title: 'The problem', bullets: ['Teams juggle 5+ planning tools', 'Context gets lost between them'] },
    { id: 'a3', title: 'Our solution', bullets: ['One timeline for tasks and meetings', 'Smart reminders that respect focus time'] },
    { id: 'a4', title: 'Next steps', bullets: ['Beta in January', 'Public launch in March'] }] },
  { id: 'p4', type: 'writer', title: 'Machine Learning Study Notes', generated: true, updatedAt: ago(4), content: '<h1>Study Notes: Machine Learning Basics</h1><h2>Key Concepts</h2><p>Supervised learning maps labelled inputs to outputs, while unsupervised learning finds structure in unlabelled data.</p><h2>Common Mistakes</h2><p>Evaluating a model on the data it was trained on hides overfitting.</p>' },
  { id: 'p5', type: 'word', title: 'Weekly Team Meeting Notes', updatedAt: ago(6), content: '<h1>Weekly Team Meeting</h1><h2>Decisions</h2><p>Ship the search redesign on Friday. Delay analytics export until the next sprint.</p><h2>Action Items</h2><ol><li>Priya: finalize QA checklist</li><li>Daniel: update release notes</li></ol>' },
  { id: 'p6', type: 'pdf', title: 'Research Proposal Draft', updatedAt: ago(9), content: '<h1>Urban Heat Islands in Mid-Size Cities</h1><h2>Introduction</h2><p>This proposal outlines a two-year study of surface temperature variation across five mid-size cities.</p>', settings: { size: 'Letter', orientation: 'Portrait', margin: 'Normal', header: '', footer: '', pageNumbers: true } }
];

const doc = (t, secs) => `<h1>${t}</h1>` + secs.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join('');
const deck = (arr) => arr.map(([title, ...bullets], i) => ({ id: 't' + i, title, bullets }));
export const templates = [
  { id: 't1', type: 'word', category: 'Academic', title: 'Lab Report', description: 'Aim, apparatus, procedure, observations, and conclusion.', content: doc('Lab Report', [['Aim', 'State what the experiment sets out to measure.'], ['Apparatus', 'List the equipment and materials used.'], ['Procedure', 'Describe each step in order.'], ['Observations', 'Record readings and results.'], ['Conclusion', 'Summarize what the results show.']]) },
  { id: 't2', type: 'word', category: 'Business', title: 'Business Proposal', description: 'Pitch a project with scope, pricing, and timeline.', content: doc('Business Proposal', [['Summary', 'Briefly describe the problem and your proposed solution.'], ['Scope of Work', 'List deliverables and what is excluded.'], ['Pricing', 'Provide a clear cost breakdown.'], ['Timeline', 'Outline milestones and delivery dates.']]) },
  { id: 't3', type: 'word', category: 'Professional', title: 'Meeting Minutes', description: 'Attendees, decisions, and action items.', content: doc('Meeting Minutes', [['Attendees', 'Names and roles.'], ['Decisions', 'What was agreed.'], ['Action Items', 'Owner, task, and due date.']]) },
  { id: 't4', type: 'word', category: 'Research', title: 'Research Paper Outline', description: 'Standard IMRaD structure for papers.', content: doc('Research Paper Outline', [['Abstract', 'Summarize the question, method, and findings.'], ['Introduction', 'Explain the gap in current knowledge.'], ['Methods', 'Describe data and analysis.'], ['Results', 'Present the main findings.'], ['Discussion', 'Interpret results and note limitations.']]) },
  { id: 't5', type: 'word', category: 'Education', title: 'Lesson Plan', description: 'Objectives, activities, and assessment for one class.', content: doc('Lesson Plan', [['Objectives', 'What students will be able to do.'], ['Activities', 'Warm-up, main task, and wrap-up.'], ['Assessment', 'How understanding will be checked.']]) },
  { id: 't6', type: 'pdf', category: 'Professional', title: 'One-Page Resume', description: 'Clean single-page resume layout.', content: doc('Your Name', [['Profile', 'Two sentences on your background and focus.'], ['Experience', 'Role, company, dates, and key results.'], ['Education', 'Degree, institution, and year.'], ['Skills', 'Tools and strengths relevant to the role.']]) },
  { id: 't7', type: 'pdf', category: 'Business', title: 'Invoice', description: 'Itemized invoice with payment terms.', content: doc('Invoice', [['Bill To', 'Client name and address.'], ['Items', 'Description, quantity, and unit price.'], ['Payment Terms', 'Due within 14 days by bank transfer.']]) },
  { id: 't8', type: 'pdf', category: 'Academic', title: 'Project Report Cover + Abstract', description: 'Title page and abstract for student projects.', content: doc('Project Title', [['Submitted by', 'Student name and roll number.'], ['Abstract', 'A 150-word summary of the project.']]) },
  { id: 't9', type: 'pdf', category: 'Research', title: 'Research Proposal', description: 'Problem, objectives, and methodology.', content: doc('Research Proposal', [['Problem Statement', 'What question are you addressing?'], ['Objectives', 'List two to four goals.'], ['Methodology', 'Describe data and methods.']]) },
  { id: 't10', type: 'ppt', category: 'Presentations', title: 'Startup Pitch Deck', description: 'Problem, solution, market, and ask.', theme: 'Modern Gradient', slides: deck([['Your Startup', 'One-line value proposition'], ['Problem', 'Who is hurting and why'], ['Solution', 'What you built'], ['Market', 'Size and growth'], ['The ask', 'Funding and use of funds']]) },
  { id: 't11', type: 'ppt', category: 'Education', title: 'Lecture Slides', description: 'Learning goals, content, and recap.', theme: 'Academic', slides: deck([['Lecture Title', 'Course and date'], ['Learning goals', 'Three things students will learn'], ['Core concept', 'Definition and example'], ['Recap', 'Key takeaways']]) },
  { id: 't12', type: 'ppt', category: 'Business', title: 'Quarterly Update', description: 'Results, highlights, and priorities.', theme: 'Professional Corporate', slides: deck([['Quarterly Update', 'Presented by the team'], ['Results', 'Revenue, growth, and margin'], ['Highlights', 'Top wins this quarter'], ['Priorities', 'Focus for next quarter']]) }
];
export const notifications = [
  { id: 1, text: 'Q3 Business Review was saved', time: '2h ago' },
  { id: 2, text: 'Backend not connected: exports are disabled', time: 'Today' },
  { id: 3, text: 'New templates added to your library', time: 'Yesterday' }
];
