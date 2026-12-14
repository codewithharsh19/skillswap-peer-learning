export const SKILL_CATEGORIES = [
  'Programming',
  'Design',
  'Communication',
  'Languages',
  'Academics',
  'Productivity',
  'Creative Skills',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const ALLOWED_DURATIONS = [30, 60];

export const STARTING_CREDITS = 10;

export const STORAGE_KEY = 'skillswap_app_state_v1';
export const STATE_VERSION = 1;

function futureIso(baseDate, daysOffset, hourOfDay, minuteOfDay = 0) {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hourOfDay, minuteOfDay, 0, 0);
  // Safety guarantee: never generate a "future" slot in the past
  if (d.getTime() <= baseDate.getTime() + 15 * 60 * 1000) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString();
}

function makeSlot(id, baseDate, daysOffset, hourOfDay, durationMinutes, minuteOfDay = 0) {
  const startIso = futureIso(baseDate, daysOffset, hourOfDay, minuteOfDay);
  const endIso = new Date(new Date(startIso).getTime() + durationMinutes * 60 * 1000).toISOString();
  return {
    id,
    startTime: startIso,
    endTime: endIso,
  };
}

function makeRelativeFutureSlot(id, baseDate, minutesFromNow, durationMinutes) {
  const startMs = baseDate.getTime() + minutesFromNow * 60 * 1000;
  const startIso = new Date(startMs).toISOString();
  const endIso = new Date(startMs + durationMinutes * 60 * 1000).toISOString();
  return {
    id,
    startTime: startIso,
    endTime: endIso,
  };
}

export function createSeedState(referenceNow = new Date()) {
  const now = new Date(referenceNow.getTime());
  const createdBase = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString();

  const members = [
    {
      id: 'mem-harsh',
      name: 'Harsh Vishwakarma',
      email: 'harsh.vishwakarma@campus-demo.edu',
      avatar: 'HV',
      avatarColor: '#312e81',
      bio: 'Computer Science undergraduate passionate about Python automation, React interfaces, and clean developer workflows.',
      skills: ['Python', 'Web Development', 'React', 'Git'],
    },
    {
      id: 'mem-priya',
      name: 'Priya Sharma',
      email: 'priya.sharma@campus-demo.edu',
      avatar: 'PS',
      avatarColor: '#7c3aed',
      bio: 'Product designer focusing on Figma design systems, user research, and accessible prototyping for student builders.',
      skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Illustration'],
    },
    {
      id: 'mem-rahul',
      name: 'Rahul Verma',
      email: 'rahul.verma@campus-demo.edu',
      avatar: 'RV',
      avatarColor: '#0f766e',
      bio: 'Debate club lead helping peers sharpen spoken English, technical storytelling, and confident interview communication.',
      skills: ['English', 'Communication', 'Public Speaking', 'Spanish'],
    },
    {
      id: 'mem-aman',
      name: 'Aman Gupta',
      email: 'aman.gupta@campus-demo.edu',
      avatar: 'AG',
      avatarColor: '#b45309',
      bio: 'Competitive programmer and peer tutor specializing in Java OOP, Data Structures, and structured study habits.',
      skills: ['Java', 'Data Structures', 'Algorithms', 'Notion'],
    },
  ];

  const offers = [
    {
      id: 'off-1',
      mentorId: 'mem-harsh',
      title: 'Python Problem Solving & Automation',
      description:
        'Hands-on 1-on-1 Python session covering functions, list comprehensions, file handling, and automating repetitive coursework scripts.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      initialRatings: [5, 5, 4, 5, 5],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off1-1', now, 1, 10, 60),
        makeSlot('slot-off1-2', now, 2, 16, 60),
        makeSlot('slot-off1-3', now, 4, 11, 60),
        makeSlot('slot-off1-4', now, 6, 17, 60),
      ],
    },
    {
      id: 'off-2',
      mentorId: 'mem-harsh',
      title: 'Modern React & Vite Frontend Studio',
      description:
        'Learn component architecture, state management patterns, custom hooks, and responsive CSS layout best practices in React.',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      initialRatings: [5, 4, 5, 5],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off2-1', now, 1, 14, 60),
        makeSlot('slot-off2-2', now, 3, 15, 60),
        makeSlot('slot-off2-3', now, 5, 18, 60),
      ],
    },
    {
      id: 'off-3',
      mentorId: 'mem-harsh',
      title: 'Git Workflows & Clean Code Reviews',
      description:
        'Master branching, resolving merge conflicts cleanly, writing clear commits, and collaborating smoothly on GitHub.',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      initialRatings: [5, 4, 5],
      createdAt: createdBase,
      slots: [
        // Also includes a near-term slot (~75 mins from now) so <2h cancellation test can be tested easily too!
        makeRelativeFutureSlot('slot-off3-near', now, 75, 30),
        makeSlot('slot-off3-2', now, 2, 11, 30, 30),
        makeSlot('slot-off3-3', now, 4, 15, 30, 30),
      ],
    },
    {
      id: 'off-4',
      mentorId: 'mem-priya',
      title: 'Figma Auto-Layout & Component Systems',
      description:
        'Build scalable UI kits in Figma using nested Auto-Layout, component variants, design tokens, and interactive prototypes.',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      initialRatings: [5, 5, 5, 4, 5],
      createdAt: createdBase,
      slots: [
        // Near-term slot (70 mins from now) + multi-day slots
        makeRelativeFutureSlot('slot-off4-near', now, 70, 60),
        makeSlot('slot-off4-2', now, 1, 15, 60),
        makeSlot('slot-off4-3', now, 3, 11, 60),
        makeSlot('slot-off4-4', now, 5, 16, 60),
      ],
    },
    {
      id: 'off-5',
      mentorId: 'mem-priya',
      title: 'UI/UX Wireframing for Student Projects',
      description:
        'Turn rough app ideas into clear user flows, low-fidelity wireframes, and usability-tested interface screens.',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      initialRatings: [5, 4, 4, 5],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off5-1', now, 1, 11, 30, 30),
        makeSlot('slot-off5-2', now, 2, 17, 30),
        makeSlot('slot-off5-3', now, 4, 14, 30),
      ],
    },
    {
      id: 'off-6',
      mentorId: 'mem-priya',
      title: 'Digital Illustration & Visual Storytelling',
      description:
        'Explore color harmony, composition, and vector illustration techniques for presentations, portfolios, and web graphics.',
      category: 'Creative Skills',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      initialRatings: [5, 5, 4],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off6-1', now, 2, 18, 60),
        makeSlot('slot-off6-2', now, 4, 17, 60),
        makeSlot('slot-off6-3', now, 6, 11, 60),
      ],
    },
    {
      id: 'off-7',
      mentorId: 'mem-rahul',
      title: 'Confident English Speaking & Fluency',
      description:
        'Practice conversational English in a supportive peer setting with real-time vocabulary coaching and pronunciation feedback.',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      initialRatings: [5, 5, 4, 5],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off7-1', now, 1, 9, 30, 30),
        makeSlot('slot-off7-2', now, 2, 13, 30),
        makeSlot('slot-off7-3', now, 3, 18, 30, 30),
        makeSlot('slot-off7-4', now, 5, 10, 30),
      ],
    },
    {
      id: 'off-8',
      mentorId: 'mem-rahul',
      title: 'Technical Interview & Presentation Coaching',
      description:
        'Structure compelling project walkthroughs, answer behavioral questions clearly, and handle live Q&A with poise.',
      category: 'Communication',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      initialRatings: [5, 5, 5, 4],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off8-1', now, 1, 17, 60),
        makeSlot('slot-off8-2', now, 3, 16, 60),
        makeSlot('slot-off8-3', now, 6, 15, 60),
      ],
    },
    {
      id: 'off-9',
      mentorId: 'mem-rahul',
      title: 'Conversational Spanish Essentials',
      description:
        'Build practical everyday Spanish vocabulary, core verb patterns, and listening confidence for beginners.',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      initialRatings: [4, 5, 4],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off9-1', now, 2, 10, 30),
        makeSlot('slot-off9-2', now, 4, 16, 30, 30),
        makeSlot('slot-off9-3', now, 6, 12, 30),
      ],
    },
    {
      id: 'off-10',
      mentorId: 'mem-aman',
      title: 'Java OOP & Clean Backend Design',
      description:
        'Deep dive into classes, interfaces, collections, exception handling, and SOLID principles using practical Java exercises.',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      initialRatings: [5, 4, 5, 5],
      createdAt: createdBase,
      slots: [
        // Overlapping slot with off-4 on day 1 at 15:00 intentionally helps test overlap validation!
        makeSlot('slot-off10-1', now, 1, 15, 60),
        makeSlot('slot-off10-2', now, 2, 14, 60),
        makeSlot('slot-off10-3', now, 4, 10, 60),
      ],
    },
    {
      id: 'off-11',
      mentorId: 'mem-aman',
      title: 'Data Structures & Graph Algorithms',
      description:
        'Master trees, heaps, BFS/DFS, shortest paths, and dynamic programming patterns for university exams and coding rounds.',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      initialRatings: [5, 5, 5, 5, 4],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off11-1', now, 2, 19, 60),
        makeSlot('slot-off11-2', now, 3, 19, 60),
        makeSlot('slot-off11-3', now, 5, 19, 60),
      ],
    },
    {
      id: 'off-12',
      mentorId: 'mem-aman',
      title: 'Notion & Time-Blocking Study Systems',
      description:
        'Design an organized semester dashboard in Notion with spaced-repetition trackers and weekly focus blocks.',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      initialRatings: [4, 5, 5],
      createdAt: createdBase,
      slots: [
        makeSlot('slot-off12-1', now, 1, 12, 30),
        makeSlot('slot-off12-2', now, 3, 13, 30, 30),
        makeSlot('slot-off12-3', now, 5, 11, 30),
      ],
    },
    {
      id: 'off-13',
      mentorId: 'mem-aman',
      title: 'Competitive Coding Timed Sprint',
      description:
        'Intensive 60-minute problem-solving simulation with live complexity analysis and edge-case debugging.',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 2,
      initialRatings: [5, 4, 5],
      createdAt: createdBase,
      slots: [
        // Single slot occupied by seeded booking BK-1002 so this offer displays "Fully Booked" out of the box
        makeSlot('slot-off13-1', now, 3, 10, 60),
      ],
    },
  ];

  // Historical seeded booking: start time already passed (3 hours ago), status Booked,
  // so Mentor (Harsh Vishwakarma) can immediately demonstrate session completion in Mentor Desk.
  const pastStart = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString();
  const pastEnd = new Date(now.getTime() - 2.5 * 60 * 60 * 1000).toISOString();
  const pastBookingCreated = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

  const upcomingSlot = offers.find((o) => o.id === 'off-13').slots[0];

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'off-3',
      learnerId: 'mem-rahul',
      mentorId: 'mem-harsh',
      slotId: 'slot-seed-hist-1',
      startTime: pastStart,
      endTime: pastEnd,
      creditCost: 2,
      status: 'Booked',
      createdAt: pastBookingCreated,
      rated: false,
      isSeedHistorical: true,
    },
    {
      id: 'BK-1002',
      offerId: 'off-13',
      learnerId: 'mem-rahul',
      mentorId: 'mem-aman',
      slotId: upcomingSlot.id,
      startTime: upcomingSlot.startTime,
      endTime: upcomingSlot.endTime,
      creditCost: 2,
      status: 'Booked',
      createdAt: createdBase,
      rated: false,
    },
  ];

  const ledger = [
    {
      id: 'TX-0001',
      memberId: 'mem-harsh',
      type: 'Initial Credit',
      signedAmount: STARTING_CREDITS,
      bookingId: null,
      description: 'Welcome time-credit grant for Harsh Vishwakarma',
      createdAt: createdBase,
    },
    {
      id: 'TX-0002',
      memberId: 'mem-priya',
      type: 'Initial Credit',
      signedAmount: STARTING_CREDITS,
      bookingId: null,
      description: 'Welcome time-credit grant for Priya Sharma',
      createdAt: createdBase,
    },
    {
      id: 'TX-0003',
      memberId: 'mem-rahul',
      type: 'Initial Credit',
      signedAmount: STARTING_CREDITS,
      bookingId: null,
      description: 'Welcome time-credit grant for Rahul Verma',
      createdAt: createdBase,
    },
    {
      id: 'TX-0004',
      memberId: 'mem-aman',
      type: 'Initial Credit',
      signedAmount: STARTING_CREDITS,
      bookingId: null,
      description: 'Welcome time-credit grant for Aman Gupta',
      createdAt: createdBase,
    },
    {
      id: 'TX-0005',
      memberId: 'mem-rahul',
      type: 'Booking Debit',
      signedAmount: -2,
      bookingId: 'BK-1001',
      description: 'Booked "Git Workflows & Clean Code Reviews" with Harsh Vishwakarma',
      createdAt: pastBookingCreated,
    },
    {
      id: 'TX-0006',
      memberId: 'mem-rahul',
      type: 'Booking Debit',
      signedAmount: -2,
      bookingId: 'BK-1002',
      description: 'Booked "Competitive Coding Timed Sprint" with Aman Gupta',
      createdAt: createdBase,
    },
  ];

  return {
    version: STATE_VERSION,
    selectedMemberId: 'mem-harsh',
    members,
    offers,
    bookings,
    ledger,
    ratings: [],
    forfeitedLedger: [],
    notifications: [
      {
        id: 'NOTIF-1',
        memberId: 'mem-harsh',
        title: 'Session Ready to Complete',
        message: 'Rahul Verma attended "Git Workflows & Clean Code Reviews" (BK-1001). Mark it completed in Mentor Desk to earn +2 credits.',
        createdAt: now.toISOString(),
        read: false,
      },
    ],
    bookingSeq: 1003,
    txSeq: 7,
    offerSeq: 14,
  };
}
