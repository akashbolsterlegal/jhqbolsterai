"use strict";
/*
 * Page content for the Bolster.AI JHQ member landing page.
 *
 * RULE: all page copy comes from "Bolster AI- JHQ signup page content.docx",
 * word for word. Nothing is taken from the website or anywhere else.
 * The UI / UX guide is used for the look and structure only, never for content.
 *
 * The only words not from the Word file are the ones the team asked for by name:
 * the form (field labels, "Create your account and start your trial.",
 * "Start Your Trial", the Service Type options), the navigation labels, and the
 * footer (copied from the footer screenshot the team supplied).
 *
 * Restart the server after editing.
 *
 * Accent words: wrap words in *asterisks* to show them in the brand gradient.
 * Line break: "\n" starts a new line (layout only, the words are unchanged).
 * Offer label: "|" splits it into the white and red halves of the badge (layout only).
 */

/* Which version of the Word file's copy the page shows: "1" or "2". */
const COPY_VERSION = "1";

const versions = {
  "1": {
    hero: {
      eyebrow: "EXCLUSIVE OFFER | FOR JHQ MEMBERS",
      title: "Intelligent Legal Support at Every *Stage of Your Case.*",
      lead: "Meet Bolster Legal AI, a legal AI platform built on years of experience supporting law firms.",
      body: [
        "From client intake, case file organization, and calendaring to medical records retrieval, medical record and billing summarization, demand letter preparation, and litigation drafting, Bolster Legal AI brings intelligent assistance to your everyday legal work.",
        "Spend less time on repetitive tasks and more time building cases, developing strategies, and advocating for your clients."
      ],
      offerTitle: "2,500 Complimentary Credits",
      offerText: "Experience Bolster Legal AI with 2,500 complimentary credits for 14 days. Exclusively for JHQ members.",
      cta: "Claim Your Exclusive Access"
    },
    benefits: {
      title: "More Than AI. *A Better Way to Work.*",
      items: [
        { title: "Faster Turnaround", text: "Accelerate document review, case preparation, and legal drafting without starting from scratch." },
        { title: "Greater Convenience", text: "Access AI-powered legal workflows across the case lifecycle through one platform." },
        { title: "Legal Expertise at the Core", text: "Experience technology developed around real-world legal workflows and years of professional experience." },
        { title: "Greater Capacity", text: "Help your team manage growing caseloads, reduce repetitive work, and make better use of existing resources." }
      ]
    },
    mission: {
      title: "Your Time Belongs Where It Matters Most.",
      text: "Our goal is simple: to give attorneys more time to practice law, build stronger cases, advocate for their clients, and grow their firms."
    },
    closing: {
      title: "Experience Bolster Legal AI for Yourself.",
      sub: "Put Bolster Legal AI to work, explore its capabilities, and discover how it can support your practice.",
      benefitTitle: "Your Exclusive JHQ Member Benefit",
      stats: ["2,500 complimentary credits", "14 days of platform access"],
      note: "An opportunity to experience AI-powered legal workflows firsthand",
      cta: "Claim My Complimentary Access"
    },
    /* not shown on the page: the team asked to remove it from the footer */
    tagline: "Built on Legal Expertise. Powered by Artificial Intelligence."
  },

  "2": {
    hero: {
      eyebrow: "EXCLUSIVE BENEFIT | FOR JHQ MEMBERS",
      title: "From Client Intake to Trial.\n*Make Every Stage of Legal Work More Efficient.*",
      lead: "Meet Bolster Legal AI, a legal AI platform built on years of experience supporting law firms and understanding the demands of legal practice.",
      body: [
        "From organizing new case files, managing client information, and calendaring deadlines to retrieving medical records, summarizing treatment histories, drafting demand letters, and preparing litigation documents, Bolster Legal AI brings intelligent assistance to the work that moves your cases forward.",
        "Designed to reduce manual effort, accelerate case preparation, and support your team's productivity, Bolster Legal AI helps you accomplish more without compromising the importance of human judgment."
      ],
      offerTitle: "2,500 Complimentary Credits",
      offerText: "Explore Bolster Legal AI with 2,500 complimentary credits for 14 days, exclusively for JHQ members.",
      cta: "Claim Your Exclusive Access"
    },
    benefits: {
      title: "Built Around the *Needs of Your Practice.*",
      items: [
        { title: "Move Cases Forward Faster", text: "Reduce the time spent reviewing documents, organizing case information, and preparing legal drafts." },
        { title: "Simplify Everyday Legal Work", text: "Bring multiple legal workflows together through one AI-powered platform." },
        { title: "Make Better Use of Your Team's Time", text: "Reduce repetitive tasks and allow your team to focus on substantive legal work." },
        { title: "Manage Growing Caseloads", text: "Support increasing workloads without placing unnecessary pressure on your existing resources." },
        { title: "Benefit from Real Legal Expertise", text: "Experience AI developed around practical legal workflows, informed by years of hands-on experience supporting law firms." }
      ]
    },
    mission: {
      title: "The Work Behind Every Case Shouldn't Take You Away From It.",
      text: "Our purpose is to help attorneys spend less time managing paperwork and more time doing what they do best: practicing law, developing case strategies, advocating for their clients, and growing their firms."
    },
    closing: {
      title: "Don't Just Take Our Word for It. Discover What Bolster Legal AI Can Do for Your Firm.",
      sub: "Explore the platform, prepare a draft, review case information, and discover how Bolster Legal AI can fit into your firm's existing workflow.",
      benefitTitle: "Your Exclusive JHQ Member Benefit",
      stats: ["2,500 Complimentary Credits", "14 Days of Access"],
      note: "Experience AI-powered legal work on your own terms.",
      cta: "Claim My Complimentary Access"
    },
    tagline: "Multilayer Intelligence for Paralegal Operations"
  }
};

/* Page-specific labels: navigation and form (the words the team asked for). */
const page = {
  title: "Bolster Legal AI | Exclusive Offer for JHQ Members",
  /* Brand logo image (branding, not page copy) */
  logo: "https://bolsterlegal.ai/wp-content/uploads/2026/11/logo_bolsterai.png",
  logoAlt: "Bolster Legal AI",
  /* Favicon: the square Bolster swirl mark, the same files the main website uses */
  icons: {
    small: "https://bolsterlegal.ai/wp-content/uploads/2026/11/cropped-logo_bolsterai-32x32.png",
    large: "https://bolsterlegal.ai/wp-content/uploads/2026/11/cropped-logo_bolsterai-192x192.png",
    apple: "https://bolsterlegal.ai/wp-content/uploads/2026/11/cropped-logo_bolsterai-180x180.png"
  },
  nav: [
    { label: "Home", href: "#top" },
    { label: "About", href: "#about" },
    { label: "Member Benefit", href: "#member-benefit" }
  ],
  headerCta: "Start Your Trial",
  form: {
    title: "Create Your Account",
    sub: "Create your account and start your trial.",
    fields: {
      firstName: { label: "Attorney First Name" },
      lastName: { label: "Attorney Last Name" },
      email: { label: "Email" },
      lawFirm: { label: "Law Firm" },
      /* Not required, but the label does not say "(optional)" */
      phone: { label: "Phone Number" },
      /* Dropdown with checkboxes: pick one or more. "All" ticks every service above
         "Other". The box shows the picked names (short names where given), or "Select". */
      serviceType: { label: "Service Type", placeholder: "Select", all: "All" },
      /* Shown only when "Other" is picked in Service Type */
      serviceOther: { label: "Please specify the service" }
    },
    /* Service Type options (after "All"). "short" is what the closed box shows.
       Descriptions are empty until the team supplies them; once filled in, the
       description shows under that option.
       Keep this list in step with SERVICE_TYPES in server.js. */
    serviceTypes: [
      { value: "Records for Retrieval (RFR)", short: "RFR", description: "" },
      { value: "Medical Summary", description: "" },
      { value: "Demands", description: "" },
      { value: "Other", description: "" }
    ],
    submit: "Start Your Trial",
    note: "Exclusively available to JHQ members.",
    successTitle: "Thank you.",
    successText: "Our executive will get in touch with you soon to guide you through the platform."
  },
  /* Footer: copied from the footer screenshot the team supplied (21 Dec 2026). */
  /* Section after the hero, as the team asked (not in the Word file). The words fold
     down to their first letters, M I L O, then open again. A word with no "lead"
     (here "for") folds away completely. */
  milo: {
    /* small line above the phrase */
    eyebrow: "We use",
    words: [
      { lead: "M", rest: "ultilayered" },
      { lead: "I", rest: "ntelligence" },
      { lead: "", rest: "for" },
      { lead: "L", rest: "egal" },
      { lead: "O", rest: "perations" }
    ]
  },
  footer: {
    blurb: "Combining AI technology with experienced virtual paralegal support to help law firms manage everyday legal work more efficiently.",
    /* Quick Links are the same as the top menu (page.nav): they jump to sections
       of this page and never lead to another site. */
    quickLinksLabel: "Quick Links",
    contactLabel: "Get in Touch",
    locationLabel: "Location",
    location: "21, Wheeler Rd, Cox Town, Bengaluru, Karnataka 560005",
    phoneLabel: "Phone",
    phone: "+15072049670",
    phoneHref: "tel:+15072049670",
    emailLabel: "Email",
    /* The first address is the primary one and is shown first. */
    emails: ["diya@bolsterlegal.com", "support@bolsterlegal.com"],
    copyright: "Bolster Legal AI. All rights reserved.",
    /* the team's wording; *MILO* is set in the brand colour */
    poweredBy: "Built on Legal Expertise. Powered by *MILO*"
  }
};

module.exports = { jhq: versions[COPY_VERSION], page };
