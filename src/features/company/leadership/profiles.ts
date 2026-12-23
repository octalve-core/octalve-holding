export type LeadershipProfile = {
  slug: string;
  name: string;
  role: string;
  shortBio: string;
  intro: string;
  responsibilities: string[];
};

export const leadershipPageContent = {
  eyebrow: "Octalve Leadership",
  title:
    "At Octalve We’re a company where everyone wakes up in the morning thinking about how we can help brands and individuals grow their businesses.",
  subtitle:
    "Meet the leadership team driving strategy, execution, innovation, and growth across the Octalve ecosystem.",
};

/** Public canonical path shared by the profile, directory, and Smart. */
export const founderProfileSlug = "ismail-aminullahi-olamide";
export const founderProfilePath = `/leadership/${founderProfileSlug}`;

/** Public, editorially maintained founder information shared by the site and Smart. */
export const founderProfile: LeadershipProfile = {
  slug: founderProfileSlug,
  name: "Ismail Aminullahi Olamide",
  role: "Founder and CEO",
  shortBio:
    "Ismail Aminullahi Olamide is a Nigerian entrepreneur and technology leader, and the Founder and Chief Executive Officer of Octalve. He leads the development of an integrated digital growth ecosystem for businesses and institutions.",
  intro:
    "As CEO, he directs Octalve’s strategy, product development, partnerships and execution. His work spans business advisory, brand development, digital platforms, software, automation and technology infrastructure, connecting these capabilities to practical business needs.",
  responsibilities: [
    "Set the long-term strategy and direction of the Octalve ecosystem.",
    "Guide product development, digital infrastructure and service innovation.",
    "Build strategic partnerships and expand opportunities for businesses and institutions.",
    "Foster a culture of accountability, quality and disciplined execution.",
  ],
};

export const founderDetails = {
  executiveTitle: "Founder and Chief Executive Officer",
  biography: [
    "His approach brings together analytical thinking, business strategy and practical technology delivery. Rather than treating digital transformation as a collection of isolated services, he focuses on building connected systems that help organisations develop their brands, reach customers and operate more effectively.",
    "Beyond Octalve, his work in business mentoring and community development reflects a wider commitment to entrepreneurship, learning and creating opportunities for young people. He brings this perspective to the development of solutions that address the needs of African businesses while aspiring to global standards.",
  ],
  leadership: {
    heading: "Technology must translate into opportunity.",
    description:
      "His leadership approach centres on understanding the real challenges facing businesses, building solutions with purpose, and developing the people and systems needed to deliver consistently. Growth, in this approach, is not just about visibility but about stronger capabilities and long-term value.",
    priorities: [
      {
        title: "Strategy & execution",
        description:
          "Connect clear business objectives with practical, accountable delivery.",
      },
      {
        title: "Product & innovation",
        description:
          "Build dependable digital products that make business operations simpler and more effective.",
      },
      {
        title: "People & opportunity",
        description:
          "Support skills development, entrepreneurship and access to the digital economy.",
      },
    ],
  },
  purpose: {
    heading: "Building an Africa-led digital growth ecosystem.",
    description:
      "Octalve’s ambition is to make professional digital capabilities more accessible to ambitious businesses and institutions, connecting strategy, creative work, software and infrastructure so organisations can grow with confidence.",
  },
  credentials: [
    {
      title: "B.Tech, Applied Geophysics",
      organisation: "Federal University of Technology, Akure (FUTA)",
      year: "2025",
    },
    {
      title: "Google Project Management Certificate",
      organisation: "Google",
      year: "2024",
    },
    {
      title: "Aspire Institute alumnus",
      organisation: "Aspire Institute",
      year: "",
    },
  ],
  community: [
    { title: "Founder and President", organisation: "IAMimpact Foundation" },
    { title: "Co-Founder", organisation: "Youths Impact Centre Africa" },
    { title: "Business Counselor", organisation: "MicroMentor" },
  ],
};

export const leadershipProfiles: LeadershipProfile[] = [
  founderProfile,
  {
    slug: "adedotun-idowu",
    name: "Adedotun Idowu",
    role: "Project Manager",
    shortBio:
      "Adedotun Idowu coordinates project execution at Octalve, ensuring that timelines, deliverables, and communication stay aligned from kickoff to completion.",
    intro:
      "As Project Manager, he translates strategy into organized execution. He works closely with design, development, and operations to keep client work moving efficiently while maintaining clarity, structure, and delivery discipline.",
    responsibilities: [
      "Coordinate project timelines, milestones, and team workflow across deliverables.",
      "Manage communication between internal teams and clients for smooth execution.",
      "Track progress, identify blockers, and ensure project quality standards are maintained.",
      "Support operational efficiency and timely delivery across multiple workstreams.",
    ],
  },
  {
    slug: "arowolo-aminat",
    name: "Arowolo Aminat",
    role: "Secretary",
    shortBio:
      "Arowolo Aminat supports the administrative and coordination backbone of Octalve, helping maintain order, communication flow, and internal organization.",
    intro:
      "As Secretary, she plays an important role in documentation, scheduling, correspondence, and internal coordination. Her work helps the company stay structured and responsive in day-to-day operations.",
    responsibilities: [
      "Manage internal documentation, records, and official correspondence.",
      "Support scheduling, meeting coordination, and administrative follow-through.",
      "Assist with communication flow between teams, leadership, and external contacts.",
      "Help maintain organized operational processes across the company.",
    ],
  },
];
