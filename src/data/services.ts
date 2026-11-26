export interface Service {
  slug: string;
  num: string;
  name: string;
  /** Three-beat line used in lists and the footer of cards. */
  beat: string;
  headline: string[];
  description: string;
  /** Marks a capability that is still being built out (shown honestly on the page). */
  developing?: boolean;
  seo: { title: string; description: string };
  hero: { title: string[]; lead: string };
  problem: { title: string; body: string[] };
  capabilities: { name: string; desc: string }[];
  outcomes: { title: string; desc: string }[];
  process: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const services: Service[] = [
  {
    slug: 'digital-marketing',
    num: '01',
    name: 'Digital Marketing',
    beat: 'Be seen. Be relevant. Be chosen.',
    headline: ['Be seen.', 'Be relevant.', 'Be chosen.'],
    description:
      'Build a stronger digital presence through strategic marketing, compelling content, audience-focused campaigns and performance-driven execution.',
    seo: {
      title: 'Digital Marketing Agency in Zimbabwe',
      description:
        'Digital marketing strategy, social media marketing, paid advertising, content and SEO from Census Bold, a growth agency in Harare working with businesses across Zimbabwe and Africa.',
    },
    hero: {
      title: ['Be seen.', 'Be relevant.', 'Be chosen.'],
      lead: 'Marketing that starts with who you need to reach and what you need them to do, then works backwards to the content, channels and budget.',
    },
    problem: {
      title: 'Your business deserves more than random posts.',
      body: [
        'Most businesses are not short of activity. They post, they boost, they run the occasional promotion. What is missing is a thread connecting any of it to a customer deciding to buy.',
        'We start from the decision you want people to make. Then we build the positioning, the content and the campaigns that move the right audience towards it, and we measure whether it is working.',
      ],
    },
    capabilities: [
      { name: 'Digital Marketing Strategy', desc: 'A clear plan for who you are reaching, where, with what message, and how success is measured.' },
      { name: 'Brand Positioning', desc: 'Defining what you stand for and why a customer should choose you over the alternative.' },
      { name: 'Audience Research', desc: 'Understanding who your customers are, what they care about and where they spend their attention.' },
      { name: 'Social Media Marketing', desc: 'Campaign-led social activity built around business objectives, not a posting quota.' },
      { name: 'Social Media Management', desc: 'Planning, producing, publishing and community management across your channels.' },
      { name: 'Content Strategy', desc: 'Themes, formats and a calendar that give your audience a reason to keep paying attention.' },
      { name: 'Paid Advertising', desc: 'Meta, Google and LinkedIn campaigns: targeting, creative, budgets, testing and optimisation.' },
      { name: 'Campaign Development', desc: 'Integrated campaigns from the idea through to creative, media and reporting.' },
      { name: 'SEO', desc: 'Technical, on-page and content work so the people searching for what you sell can find you.' },
      { name: 'Marketing Analytics', desc: 'Tracking and reporting that tell you what is working in plain language.' },
    ],
    outcomes: [
      { title: 'A presence people can find', desc: 'Your business shows up where your customers are actually looking.' },
      { title: 'A message that lands', desc: 'Clear positioning, carried consistently across every channel.' },
      { title: 'Demand you can trace', desc: 'Enquiries and sales linked back to the activity that produced them.' },
      { title: 'Budget spent on purpose', desc: 'Decisions made from evidence, not habit or guesswork.' },
    ],
    process: [
      { title: 'Audit', desc: 'We review your current presence, channels, competitors and results to date.' },
      { title: 'Position', desc: 'We define the audience, the message and the objectives worth measuring.' },
      { title: 'Launch', desc: 'We produce the content and campaigns and put them in market.' },
      { title: 'Optimise', desc: 'We report, learn from the numbers and adjust what we run next.' },
    ],
    faqs: [
      { q: 'Do you only manage social media?', a: 'No. Social media is one channel. We look at the whole picture, including search, paid media, content and your website, and recommend the mix that fits your objectives and budget.' },
      { q: 'How soon will we see results?', a: 'Paid campaigns produce data within weeks. Organic content and SEO build more slowly. We will be clear at the start about what to expect and when, and we will not promise numbers we cannot stand behind.' },
      { q: 'Can you work with our in-house team?', a: 'Yes. We can run your marketing end to end, or support an existing team with strategy, creative or campaign execution.' },
    ],
  },
  {
    slug: 'creative-studio',
    num: '02',
    name: 'Creative Studio',
    beat: 'Create. Captivate. Connect.',
    headline: ['Ideas deserve', 'better execution.'],
    description:
      'Transform ideas into powerful visual experiences through motion graphics, animation, video production and creative storytelling.',
    seo: {
      title: 'Creative Studio: Motion Graphics, Animation and Video Production',
      description:
        'Motion graphics, 2D and 3D animation, commercials, explainer videos and graphic design. The Census Bold creative studio is powered by Clone People in Harare, Zimbabwe.',
    },
    hero: {
      title: ['Ideas deserve', 'better execution.'],
      lead: 'Motion, animation, film and design made by a studio team, built to carry a message and hold attention.',
    },
    problem: {
      title: "Don't just create content. Create a reason to connect.",
      body: [
        'A strong idea can be lost in average execution. Audiences scroll past work that looks like everything else, however good the thinking behind it.',
        'Our creative is produced in-house through Clone People, the animation, motion and film studio behind Census Bold. The people who shape your strategy work alongside the people who make the work, so the creative serves the objective it was commissioned for.',
      ],
    },
    capabilities: [
      { name: 'Motion Graphics', desc: 'Animated design for campaigns, social, presentations and broadcast.' },
      { name: '2D Animation', desc: 'Character and graphic animation for stories, explainers and adverts.' },
      { name: '3D Animation', desc: 'Product visualisation, environments and dimensional brand moments.' },
      { name: 'Commercial Production', desc: 'Adverts for television, cinema and digital, from concept to delivery.' },
      { name: 'Explainer Videos', desc: 'Complex products, services and processes made simple to understand.' },
      { name: 'Promotional Videos', desc: 'Launch films, event content and brand pieces that earn attention.' },
      { name: 'Video Editing', desc: 'Editing, colour, sound and finishing for footage you already have.' },
      { name: 'Visual Storytelling', desc: 'Scripts, storyboards and narrative structure before anything is animated.' },
      { name: 'Creative Campaigns', desc: 'One idea carried across film, social, print and digital.' },
      { name: 'Graphic Design', desc: 'Campaign visuals, social assets, layouts and brand materials.' },
    ],
    outcomes: [
      { title: 'Work people remember', desc: 'Distinctive creative that separates you from the feed around it.' },
      { title: 'A clearer story', desc: 'Your product or message explained in a way people grasp quickly.' },
      { title: 'Consistency', desc: 'One visual language across every format and channel.' },
      { title: 'Assets that work harder', desc: 'Creative planned for reuse across campaigns, not a single post.' },
    ],
    process: [
      { title: 'Brief', desc: 'We agree the objective, audience, message and where the work will live.' },
      { title: 'Concept', desc: 'We develop the idea, script and visual direction for your approval.' },
      { title: 'Produce', desc: 'Design, animation, filming and editing, with review points along the way.' },
      { title: 'Deliver', desc: 'Final files in every format and ratio your channels need.' },
    ],
    faqs: [
      { q: 'Who actually makes the work?', a: 'Census Bold creative is produced by Clone People, the creative studio Census Bold operates under. It specialises in storytelling, animation, design and digital experiences.' },
      { q: 'Can we commission a single video?', a: 'Yes. We take on individual productions as well as ongoing creative for campaigns.' },
      { q: 'Do you write the script too?', a: 'Yes. Concept, script and storyboard are part of the process, and they are where most of the value is decided.' },
    ],
  },
  {
    slug: 'ai-workflows',
    num: '03',
    name: 'AI Workflows',
    beat: 'Automate. Connect. Scale.',
    headline: ['Work smarter.', 'Build intelligence', 'into your workflow.'],
    description:
      'Explore how artificial intelligence and automation can improve marketing processes, reduce repetitive work and help businesses operate more efficiently.',
    developing: true,
    seo: {
      title: 'AI Workflows and Marketing Automation Consulting',
      description:
        'Practical consulting and implementation for AI workflows and marketing automation. Census Bold helps businesses in Zimbabwe and Africa reduce repetitive work with sensible, well-scoped automation.',
    },
    hero: {
      title: ['Work smarter.', 'Build intelligence', 'into your workflow.'],
      lead: 'A consulting and implementation capability for businesses that want to use AI and automation where it genuinely helps.',
    },
    problem: {
      title: 'The same tasks, done by hand, every single week.',
      body: [
        'Copying enquiries into a spreadsheet. Chasing follow-ups from memory. Rebuilding the same report every month. Repetitive work quietly consumes the time your team should spend with customers.',
        'We help you find the tasks worth automating and design workflows around the tools you already use. This is a capability we are actively developing, so every engagement begins with a consultation and a clearly scoped first project. We do not sell a packaged AI product, and we will tell you plainly when a simpler fix is the better answer.',
      ],
    },
    capabilities: [
      { name: 'AI Workflow Design', desc: 'Mapping a process and designing where automation and AI can take on the repetitive steps.' },
      { name: 'Marketing Automation', desc: 'Follow-ups, nurture sequences and scheduling that run without manual effort.' },
      { name: 'AI Research Workflows', desc: 'Structured approaches to market, competitor and audience research with AI assistance.' },
      { name: 'Lead Generation Automation', desc: 'Capturing, routing and responding to enquiries so fewer are lost.' },
      { name: 'Intelligent Data Processing', desc: 'Turning scattered information into organised, usable records.' },
      { name: 'Business Process Automation', desc: 'Connecting the tools you already use so data moves without retyping.' },
      { name: 'AI-Assisted Content Workflows', desc: 'Faster drafting and repurposing, with people making the final decisions.' },
    ],
    outcomes: [
      { title: 'Less repetitive work', desc: 'Time returned to the tasks that need human judgement.' },
      { title: 'Faster response', desc: 'Enquiries acknowledged and routed while interest is still high.' },
      { title: 'Fewer dropped threads', desc: 'Follow-up that happens on schedule, not by memory.' },
      { title: 'Systems you own', desc: 'Built in your accounts and documented so your team can run them.' },
    ],
    process: [
      { title: 'Consult', desc: 'We look at how the work happens today and where the time goes.' },
      { title: 'Map', desc: 'We identify the steps worth automating and the ones that should stay human.' },
      { title: 'Pilot', desc: 'We build one well-scoped workflow and test it against real use.' },
      { title: 'Refine', desc: 'We adjust, document and hand over before considering what comes next.' },
    ],
    faqs: [
      { q: 'Do you have your own AI product?', a: 'No. We do not sell proprietary AI software. We design and implement workflows using established tools, chosen to suit your business.' },
      { q: 'Is this an established service?', a: 'It is a developing capability. We are building it carefully, which is why engagements start with a consultation and a small, clearly defined first project.' },
      { q: 'Will AI replace our team?', a: 'That is not the aim. The goal is to remove repetitive work so your people can focus on customers, decisions and creative thinking. A person stays responsible for anything that matters.' },
    ],
  },
  {
    slug: 'growth-systems',
    num: '04',
    name: 'Growth Systems',
    beat: 'Attract. Convert. Grow.',
    headline: ['Turn attention', 'into opportunity.'],
    description:
      'Develop stronger systems for customer acquisition, engagement, lead generation, conversion and business growth.',
    seo: {
      title: 'Growth Systems: Funnels, Lead Generation and Conversion',
      description:
        'Customer journey design, sales funnels, lead generation systems, conversion optimisation and marketing dashboards from Census Bold, a growth agency in Harare, Zimbabwe.',
    },
    hero: {
      title: ['Turn attention', 'into opportunity.'],
      lead: 'Attention is valuable. Knowing what to do with it is even more valuable. We design the path from first contact to loyal customer.',
    },
    problem: {
      title: 'Interest arrives. Then nothing happens.',
      body: [
        'Someone sees your advert, visits your page, sends a message. What happens next is often left to chance: a slow reply, no follow-up, no record that they ever enquired.',
        'A growth system connects those moments. We map the journey a customer takes, find where people drop away, and build the steps that carry them forward, with measurement at every stage so you can see what to fix.',
      ],
    },
    capabilities: [
      { name: 'Customer Journey Design', desc: 'Mapping every step from discovery to purchase and beyond.' },
      { name: 'Sales Funnels', desc: 'Landing pages, offers and sequences that guide people towards a decision.' },
      { name: 'Lead Generation Systems', desc: 'Reliable ways to attract and capture qualified enquiries.' },
      { name: 'Conversion Optimisation', desc: 'Testing and improving the points where prospects hesitate or leave.' },
      { name: 'Marketing Dashboards', desc: 'One clear view of the numbers that matter to your business.' },
      { name: 'CRM Strategy', desc: 'Structuring how leads and customers are recorded, followed up and retained.' },
      { name: 'Performance Measurement', desc: 'Defining what to measure and reviewing it on a regular rhythm.' },
    ],
    outcomes: [
      { title: 'A visible pipeline', desc: 'You know how many enquiries arrive, from where, and what becomes of them.' },
      { title: 'Fewer lost leads', desc: 'Every enquiry is captured and followed up.' },
      { title: 'Better conversion', desc: 'More of the attention you already earn turns into business.' },
      { title: 'Clearer decisions', desc: 'Evidence for where to invest next.' },
    ],
    process: [
      { title: 'Map', desc: 'We chart the current customer journey and locate the gaps.' },
      { title: 'Design', desc: 'We plan the funnel, touchpoints and measurement.' },
      { title: 'Build', desc: 'We put the pages, sequences and tracking in place.' },
      { title: 'Improve', desc: 'We review performance and refine the weakest stage first.' },
    ],
    faqs: [
      { q: 'Do we need a CRM already?', a: 'No. We can work with what you have, even if that is a spreadsheet and WhatsApp, and recommend tools only when they will genuinely help.' },
      { q: 'How is this different from digital marketing?', a: 'Marketing earns attention. A growth system decides what happens to that attention afterwards. The two work best when they are planned together.' },
      { q: 'Can you guarantee a conversion rate?', a: 'No, and you should be cautious of anyone who does. We commit to a clear process, honest measurement and continuous improvement.' },
    ],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug)!;
