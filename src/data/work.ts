import type { ImageMetadata } from 'astro';
import still1 from '../assets/work/film-still-1.png';
import still2 from '../assets/work/film-still-2.png';
import still3 from '../assets/work/film-still-3.png';
import still4 from '../assets/work/film-still-4.png';
import flyerDark from '../assets/work/flyer-dark.webp';
import flyerLight from '../assets/work/flyer-light.webp';
import doorway from '../assets/gen/concept-doorway.png';
import sequence from '../assets/gen/concept-sequence.png';
import steps from '../assets/gen/concept-steps.png';
import beacon from '../assets/gen/concept-beacon.png';

export interface Project {
  slug: string;
  title: string;
  /** "studio" = real Census Bold work for its own brand. "concept" = illustrative, not client work. */
  kind: 'studio' | 'concept';
  kindLabel: string;
  category: string;
  year: string;
  summary: string;
  contribution: string[];
  cover: ImageMetadata;
  coverAlt: string;
  /** Portrait artwork is letterboxed on a dark stage instead of cropped. */
  coverFit?: 'cover' | 'contain';
  video?: { src: string; preview: string; duration: string };
  gallery: { src: ImageMetadata; alt: string; fit?: 'cover' | 'contain' }[];
  sections: { heading: string; body: string }[];
  /** Shown on concept pages so nobody mistakes them for delivered results. */
  disclaimer?: string;
}

const CONCEPT_NOTE =
  'This is a concept study. It illustrates how Census Bold would approach a challenge like this. It is not client work and describes no real results. The image is an abstract illustration created for this site.';

export const projects: Project[] = [
  {
    slug: 'census-bold-launch-film',
    title: 'Census Bold launch film',
    kind: 'studio',
    kindLabel: 'Studio project',
    category: 'Motion Graphics',
    year: '2026',
    summary:
      'A motion graphics film introducing Census Bold: why business is changing, why marketing has to change with it, and what we do about it.',
    contribution: ['Concept and script', 'Design', 'Motion graphics', 'Edit and sound'],
    cover: still1,
    coverAlt: 'Frame from the Census Bold launch film: three purple title bars reading AI Workflows, Growth Systems and Digital Marketing.',
    video: { src: '/media/census-bold-film.mp4', preview: '/media/census-bold-film-preview.mp4', duration: '0:54' },
    gallery: [
      { src: still2, alt: 'Frame from the launch film: a purple circle with the line "This isn\'t just a new way to market".' },
      { src: still3, alt: 'Frame from the launch film: the concentric purple Census Bold emblem on white.' },
      { src: still4, alt: 'Closing frame of the launch film showing the Census Bold logo.' },
    ],
    sections: [
      { heading: 'The brief', body: 'Introduce a new brand in under a minute. Explain what Census Bold is for before explaining what it sells, and do it in a way that shows the craft the studio can deliver.' },
      { heading: 'The approach', body: 'The film opens on a simple observation, that business is changing, and asks why marketing still works the same way. Kinetic typography carries the argument. The brand\'s concentric emblem is used as a recurring device: a lens, a transition and a full stop.' },
      { heading: 'The craft', body: 'Designed and animated in-house in the brand\'s white, ink and purple palette, with flat geometric shapes, bold condensed type and restrained live-action inserts. Produced with Clone People, the studio behind Census Bold.' },
    ],
  },
  {
    slug: 'easier-to-find-campaign',
    title: '"Easier to find" campaign',
    kind: 'studio',
    kindLabel: 'Studio project',
    category: 'Brand Campaign',
    year: '2026',
    summary:
      'A launch campaign for social built on one direct question: if people can\'t find you, can they buy from you?',
    contribution: ['Campaign idea', 'Copywriting', 'Art direction', 'Graphic design'],
    cover: beacon,
    coverAlt: 'Abstract illustration: a field of dark pillars with a single one lit in purple.',
    gallery: [
      { src: flyerDark, alt: 'Dark version of the campaign artwork with the headline in white condensed type and a purple concentric graphic.', fit: 'contain' },
      { src: flyerLight, alt: 'Light version of the campaign artwork with the headline in dark ink on an off-white background.', fit: 'contain' },
    ],
    sections: [
      { heading: 'The idea', body: 'Most marketing messages talk about the agency. This one talks about the reader\'s business. A single question makes the cost of being invisible feel immediate, and the answer is obvious before the body copy begins.' },
      { heading: 'The design', body: 'Typography does the work. A condensed headline fills the frame, a purple rule separates the question from the promise, and the brand\'s concentric form sits quietly at the edge. Dark and light versions keep the campaign fresh across a feed.' },
      { heading: 'The promise', body: 'One line of support, "Census Bold helps modern businesses get discovered, trusted and chosen online", and one instruction: make your business easier to find.' },
    ],
  },
  {
    slug: 'concept-property-enquiries',
    title: 'From viewing to offer',
    kind: 'concept',
    kindLabel: 'Concept study',
    category: 'Growth Systems / Real Estate',
    year: 'Concept',
    summary:
      'How a property developer could turn scattered enquiries into a single, visible pipeline from first message to offer.',
    contribution: ['Customer journey design', 'Lead capture', 'Follow-up sequence', 'Reporting'],
    cover: doorway,
    coverAlt: 'Abstract illustration: a dark wall with a single doorway lit in purple.',
    gallery: [],
    disclaimer: CONCEPT_NOTE,
    sections: [
      { heading: 'The situation', body: 'Enquiries arrive across Instagram, WhatsApp and the website. Each is answered by whoever is free. Viewings are booked by hand, follow-up depends on memory, and nobody can say how many enquiries became viewings last month.' },
      { heading: 'What we would build', body: 'One intake point for every channel. An immediate, helpful first response that covers the standard questions and captures budget, area and timeline. Interested buyers are routed to an agent\'s calendar; the rest join a patient follow-up sequence. Every enquiry lands in one pipeline.' },
      { heading: 'What it would make possible', body: 'Faster replies, fewer forgotten leads, and a monthly view of enquiry-to-viewing conversion by source. That is the figure that tells you where next month\'s budget should go.' },
    ],
  },
  {
    slug: 'concept-clinic-appointments',
    title: 'From enquiry to appointment',
    kind: 'concept',
    kindLabel: 'Concept study',
    category: 'AI Workflows / Healthcare',
    year: 'Concept',
    summary:
      'How a private clinic could answer routine questions, fill empty slots and take pressure off the front desk.',
    contribution: ['Workflow design', 'Messaging automation', 'Booking integration', 'Escalation rules'],
    cover: sequence,
    coverAlt: 'Abstract illustration: a row of dark capsule forms with one in purple.',
    gallery: [],
    disclaimer: CONCEPT_NOTE,
    sections: [
      { heading: 'The situation', body: 'Reception is the bottleneck. Calls queue, WhatsApp messages are read hours later, and appointment slots sit empty because nobody could confirm them in time. No-shows are discovered on the day.' },
      { heading: 'What we would build', body: 'A messaging workflow that handles routine questions, checks availability, books into the practice calendar and sends confirmations and reminders. Anything clinical or urgent goes straight to staff, under a written rule for what qualifies.' },
      { heading: 'What it would make possible', body: 'Fewer missed enquiries and empty slots, and a front desk that can give its attention to the patients in the room. The practice also sees which services people actually ask about.' },
    ],
  },
  {
    slug: 'concept-school-admissions',
    title: 'One admissions journey',
    kind: 'concept',
    kindLabel: 'Concept study',
    category: 'Digital Marketing / Education',
    year: 'Concept',
    summary:
      'How a school could connect open days, applications and parent follow-up into one journey the head can read at a glance.',
    contribution: ['Campaign planning', 'Intake design', 'Parent communications', 'Dashboard'],
    cover: steps,
    coverAlt: 'Abstract illustration: a staircase of dark blocks rising to a purple-lit top step.',
    gallery: [],
    disclaimer: CONCEPT_NOTE,
    sections: [
      { heading: 'The situation', body: 'Parents enquire at open days and leave a name on a clipboard. Follow-up depends on whether anyone has time that week. Applications arrive in three formats, and nobody knows how many enquiries became applications or why the rest stopped.' },
      { heading: 'What we would build', body: 'A campaign that brings the right families to open days, a single intake form with QR codes on the day, and a planned parent journey from enquiry to application, with document collection that tracks what is missing.' },
      { heading: 'What it would make possible', body: 'Every enquiry in one place, followed up on a schedule, and one view of the whole admissions funnel: enquiries, attendance, applications, offers and enrolments.' },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)!;
