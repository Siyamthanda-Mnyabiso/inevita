// Used only when Supabase is unreachable, so the public site never goes blank.
export const defaultSettings = {
  public_email: "hello@inevita.com",
  site_title: "Inevita",
  site_description: "Inevita is an agency for brands that want to feel inevitable.",
  time_options: ["Morning (8:00 to 12:00)", "Afternoon (12:00 to 17:00)", "Evening (17:00 to 19:00)"],
  notify_enabled: true,
};

export const defaultServices = [
  {
    id: "brand",
    name: "Brand & Cultural Strategy",
    color: "lime",
    description:
      "We help brands define who they are, understand the audiences they serve and identify opportunities to strengthen their relevance and positioning.",
    capabilities: [
      "Brand positioning and identity direction",
      "Brand communication and messaging",
      "Cultural research and audience insights",
      "Creative direction",
      "Campaign strategy and concept development",
    ],
  },
  {
    id: "video",
    name: "Video Production",
    color: "surface",
    description:
      "We transform ideas into compelling visual stories through considered cinematography, creative direction and professional production.",
    capabilities: [
      "Brand commercials",
      "Campaign and promotional videos",
      "Product films and advertisements",
      "Documentary and interview production",
      "Event videography",
      "Photography and visual content",
      "Video editing and post-production",
    ],
  },
  {
    id: "social",
    name: "Social Content Creation",
    color: "ink",
    description:
      "We develop platform-native content that helps brands communicate consistently, capture attention and build meaningful connections with their audiences.",
    capabilities: [
      "Short-form video and Reels",
      "Social-first campaign content",
      "Content series and recurring formats",
      "Creator-led and UGC-style content",
      "Product and lifestyle content",
      "Content repurposing and adaptation",
      "Monthly content production",
    ],
  },
  {
    id: "motion",
    name: "Motion Design & AI Content Creation",
    color: "amber",
    description:
      "We explore motion, digital design and emerging creative technologies to expand how brands communicate, visualise ideas and engage audiences.",
    capabilities: [
      "Motion graphics and animated typography",
      "2D and 3D visual design",
      "AI-assisted creative development",
      "Generative imagery and video",
      "Product visualisation",
      "Experimental visual storytelling",
      "AI-enhanced campaign assets",
    ],
  },
];

export const defaultProjects = [
  ["aurelia", "Aurelia", "Identity / Web", "2026"],
  ["kasi-eats", "Kasi Eats", "Product / Motion", "2026"],
  ["northbound", "Northbound", "Strategy / Brand", "2025"],
  ["ondine", "Ondine", "Web Experience", "2025"],
].map(([slug, title, kind, year], i) => ({
  id: slug,
  slug,
  title,
  client: title,
  kind,
  year,
  services: [],
  brief: "",
  deliverables: [],
  cover_url: null,
  gallery: [],
  status: "published",
  position: i + 1,
}));

// Block colours shared by the public site and the admin preview.
export const colorMap = {
  lime: { bg: "#c2f84f", fg: "#121212" },
  surface: { bg: "#f3f3f3", fg: "#121212" },
  ink: { bg: "#121212", fg: "#ffffff" },
  amber: { bg: "#f59e0b", fg: "#121212" },
};
