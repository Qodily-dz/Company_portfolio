import type { Project } from "./work";

/**
 * Screenshot-backed projects imported from the companion portfolio project.
 * The copy is kept factual and qualitative; the screenshots are the source
 * of truth for the product evidence shown in each case study.
 */
export const PORTFOLIO_PROJECTS: Project[] = [
  {
    id: "business-portal",
    title: "Business Portal",
    category: "Enterprise · Operations",
    short: "One operational portal across five business domains.",
    summary:
      "A Sonatrach internal portal consolidating briefing, accommodation, contracts, fleet, investment, IT and pharmacy workflows behind one identity model.",
    problem:
      "Five operational domains had separate tools, user tables and reporting paths. People working across domains carried multiple credentials, while managers moved between systems to understand one situation.",
    solution:
      "A shared entry point with module-level permissions and a consistent interaction model, keeping each domain recognizable while making the overall operation easier to govern.",
    approach:
      "Shape the portal around the work people complete: shared identity, clear roles, module access and workflows that do not require knowledge of the legacy tool behind them.",
    design:
      "A dense operational interface with a global dashboard, module-specific workspaces and a maintained landing surface for the information teams need each day.",
    product:
      "React modules over Django services and PostgreSQL data, with Active Directory identity, role-based access, operational dashboards, audit logs and recoverable backups.",
    technology: ["React", "Django", "PostgreSQL", "Docker", "Active Directory"],
    outcome:
      "Five disconnected management domains consolidated into one operational surface with explicit permissions and a clearer path from records to reporting.",
    accent: { a: "#201a8b", b: "#8b83d8" },
    span: "md:col-span-7",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["business-portal-01-home.png", "Business Portal overview"],
      ["business-portal-02-module-catalogue.png", "Business Portal module catalogue"],
      ["business-portal-03-module-access.png", "Business Portal access controls"],
      ["business-portal-18-administration.png", "Business Portal administration"],
      ["business-portal-04-direction.png", "Business Portal direction dashboard"],
      ["business-portal-05-bat.png", "Business Portal briefing module"],
      ["business-portal-06-contracts.png", "Business Portal contracts module"],
      ["business-portal-07-accommodation.png", "Business Portal accommodation module"],
      ["business-portal-08-automobile.png", "Business Portal fleet module"],
      ["business-portal-09-investments.png", "Business Portal investment module"],
      ["business-portal-10-it-vault.png", "Business Portal IT vault"],
      ["business-portal-11-it-monitor.png", "Business Portal infrastructure monitor"],
      ["business-portal-12-pharmacy.png", "Business Portal pharmacy module"],
      ["business-portal-13-business-tv.png", "Business Portal internal communications"],
      ["business-portal-14-audit-backup.png", "Business Portal audit and backup"],
      ["business-portal-15-landing-management.png", "Business Portal landing management"],
      ["business-portal-16-daily-dashboard.png", "Business Portal daily dashboard"],
      ["business-portal-17-hse.png", "Business Portal HSE module"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "permata-bangun-indo",
    title: "PT Permata Bangun Indo",
    category: "Corporate · Company Profile",
    short: "A focused company profile for a construction and engineering group.",
    summary:
      "An image-led corporate website that explains the company, its services and its operating credibility without burying visitors in corporate detail.",
    problem:
      "The company needed a digital profile that could establish trust, explain its work and keep the path to contact visible.",
    solution:
      "A responsive content-led experience organized around company story, services and proof points.",
    approach:
      "Structure the narrative from introduction to service offer to evidence, so prospective clients and partners understand the business before they reach out.",
    design:
      "A premium image-led company profile with clear section rhythm and a direct route from discovery to contact.",
    product:
      "Responsive company profile, service presentation, project proof and contact path.",
    technology: ["Corporate UI", "Responsive design", "Content design"],
    outcome:
      "A more credible and coherent digital surface for prospective clients and partners.",
    accent: { a: "#201a8b", b: "#b7a9d2" },
    span: "md:col-span-5",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["permata-bangun-indo.png", "PT Permata Bangun Indo home"],
      ["permata-01-services.png", "PT Permata Bangun Indo services"],
      ["permata-02-timeline.png", "PT Permata Bangun Indo timeline"],
      ["permata-03-vision.png", "PT Permata Bangun Indo vision"],
      ["permata-04-why.png", "PT Permata Bangun Indo reasons to choose"],
      ["permata-05-about.png", "PT Permata Bangun Indo about"],
      ["permata-06-projects.png", "PT Permata Bangun Indo projects"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "qoomily",
    title: "Qoomily",
    category: "Commerce · Product",
    short: "An Algerian commerce product connecting storefront and operations.",
    summary:
      "A French-first commerce platform that brings product discovery, delivery context and the operational dashboard into one approachable product story.",
    problem:
      "Local merchants need commerce tools that feel familiar, explain themselves quickly and respect Algerian delivery and payment realities.",
    solution:
      "A responsive product surface with a clear launch narrative, product context, trust signals and a direct route into the working storefront.",
    approach:
      "Start with a simple promise, then support it with the visual dashboard and operational context a merchant needs before committing.",
    design:
      "A confident commerce interface balancing storefront clarity with a concrete dashboard view of products, orders and delivery.",
    product:
      "Storefront entry, product and order context, delivery information, dashboard proof and onboarding path.",
    technology: ["E-commerce UX", "Responsive UI", "Product design"],
    outcome:
      "Qoomily communicates its value quickly while making the product feel concrete before a merchant starts.",
    accent: { a: "#201a8b", b: "#8b83d8" },
    span: "md:col-span-5",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["qoomily.png", "Qoomily product overview"],
      ["qoomily-01-features.png", "Qoomily features"],
      ["qoomily-02-proof.png", "Qoomily product proof"],
      ["qoomily-02-pricing.png", "Qoomily pricing"],
      ["qoomily-03-cta.png", "Qoomily call to action"],
      ["qoomily-01-dashboard.png", "Qoomily dashboard"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "mohamed-cherif-bouanaka",
    title: "Mohamed-Cherif Bouanaka",
    category: "Editorial · Portfolio",
    short: "An editorial portfolio for a Constantine painter.",
    summary:
      "A quiet, typographic portfolio that gives the artist's name, work and visual language room to be experienced rather than scanned as a generic gallery.",
    problem:
      "The portfolio needed to feel like an artist's body of work instead of a standard gallery template.",
    solution:
      "A restrained, image-led presentation with generous space, bilingual navigation direction and clear paths through biography, work and contact.",
    approach:
      "Keep the artist and artwork primary by using typography and pacing as the interface, not as decoration around a gallery grid.",
    design:
      "A spacious editorial system centered on the artist's identity, with artwork treated as the main content and the surrounding UI kept quiet.",
    product:
      "Responsive biography, CV, certificates, selected works and contact journeys.",
    technology: ["Editorial layout", "Portfolio UX", "Responsive UI"],
    outcome:
      "A considered digital context that gives the artist a distinctive first impression and a focused path into the work.",
    accent: { a: "#201a8b", b: "#b7a9d2" },
    span: "md:col-span-4",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["mohamed-cherif-bouanaka.png", "Mohamed-Cherif Bouanaka portfolio"],
      ["mohamed-cherif-01-about.png", "Mohamed-Cherif Bouanaka about"],
      ["mohamed-cherif-02-cv.png", "Mohamed-Cherif Bouanaka CV"],
      ["mohamed-cherif-03-certificates.png", "Mohamed-Cherif Bouanaka certificates"],
      ["mohamed-cherif-04-works.png", "Mohamed-Cherif Bouanaka works"],
      ["mohamed-cherif-05-contact.png", "Mohamed-Cherif Bouanaka contact"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "le-100-studio",
    title: "Le 100 Studio",
    category: "Music · Booking",
    short: "A recording studio website that makes the atmosphere bookable.",
    summary:
      "A cinematic studio site using bold type, red light and production language to turn the recording space into an experience people want to enter.",
    problem:
      "A recording studio sells atmosphere as much as services, so a standard brochure layout would undersell the place.",
    solution:
      "An image-led landing page combining brand narrative, service details and a direct booking path.",
    approach:
      "Build the experience around the studio's visual language, then make booking the natural continuation of the story.",
    design:
      "Bold typography, cinematic imagery and production language carried through the interface from the first frame to the booking action.",
    product:
      "Studio story, services, production space, booking flow and offer packs.",
    technology: ["Studio website", "Booking UX", "Art direction"],
    outcome:
      "The site makes the studio feel tangible and gives visitors a clear next action.",
    accent: { a: "#201a8b", b: "#b7a9d2" },
    span: "md:col-span-7",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["le-100-studio.png", "Le 100 Studio overview"],
      ["le-100-studio-01-place.png", "Le 100 Studio place"],
      ["le-100-studio-02-process.png", "Le 100 Studio process"],
      ["le-100-studio-03-services.png", "Le 100 Studio services"],
      ["le-100-studio-04-space.png", "Le 100 Studio space"],
      ["le-100-studio-05-booking.png", "Le 100 Studio booking"],
      ["le-100-studio-06-packs.png", "Le 100 Studio packs"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "raid-vision",
    title: "Raid Vision",
    category: "Media · Portfolio",
    short: "A cinematic portfolio for a filmmaker, editor and colourist.",
    summary:
      "A dark, atmospheric portfolio that makes the filmmaker's eye the first thing visitors feel before they enter selected work.",
    problem:
      "The portfolio needed to communicate a point of view before asking visitors to inspect individual projects.",
    solution:
      "A restrained media portfolio with oversized type, production metadata and a persistent visual frame around selected work.",
    approach:
      "Use the visual language of a film set—dark field, scale and production detail—to make the portfolio memorable without adding noise.",
    design:
      "A cinematic presentation that keeps selected work primary and gives services and contact a clear continuation path.",
    product:
      "Selected work, services, production metadata and contact direction across Arabic, French and English navigation.",
    technology: ["Media portfolio", "Motion direction", "Editorial UI"],
    outcome:
      "A focused portfolio presence that gives the filmmaker a memorable entry point into the work.",
    accent: { a: "#201a8b", b: "#8b83d8" },
    span: "md:col-span-5",
    badge: "Client Production",
    isProduction: true,
    gallery: [{ url: "/work/portfolio/raid-vision.png", alt: "Raid Vision portfolio" }],
  },
  {
    id: "oubeats-records",
    title: "OuBeats Records",
    category: "Music · Studio",
    short: "A sound-led studio website with visible booking and beats discovery.",
    summary:
      "A dark, high-energy studio experience combining production services, a beats vault and booking actions in one confident interface.",
    problem:
      "The studio needed to feel premium and current while keeping the practical booking action obvious.",
    solution:
      "A responsive landing page joining studio story, beats discovery, services and booking into one path.",
    approach:
      "Use a dark surface, electric signal and audio-inspired rhythm to connect the brand promise to the next action.",
    design:
      "A contemporary studio identity where motion, sound cues and service hierarchy make the experience feel active without obscuring the offer.",
    product:
      "Beats catalogue, studio services, gear and booking journey.",
    technology: ["Studio website", "Booking UX", "Audio presentation"],
    outcome:
      "The website turns a service list into a clear studio experience with strong conversion points.",
    accent: { a: "#201a8b", b: "#b7a9d2" },
    span: "md:col-span-4",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["oubeats-01-catalog.png", "OuBeats Records catalogue"],
      ["oubeats-02-services.png", "OuBeats Records services"],
      ["oubeats-03-gear.png", "OuBeats Records gear"],
      ["oubeats-04-booking.png", "OuBeats Records booking"],
      ["oubeats-05-about.png", "OuBeats Records about"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
  {
    id: "parasante",
    title: "H2Cosmetics / Parasanté",
    category: "Commerce · Health",
    short: "A trust-led parapharmacy storefront for everyday health.",
    summary:
      "A calm commerce experience organizing the catalogue around product quality, expert advice and delivery confidence.",
    problem:
      "A health storefront needs to feel credible and easy to navigate without becoming clinical or overwhelming.",
    solution:
      "A restrained storefront with clear category entry points and trust signals before the visitor begins browsing.",
    approach:
      "Keep the palette calm, the catalogue legible and delivery and advice visible as part of the product experience.",
    design:
      "A light, reassuring commerce system with generous spacing, simple paths and a clear health-oriented hierarchy.",
    product:
      "Product catalogue, categories, product context, contact and delivery confidence signals.",
    technology: ["Commerce UX", "Catalogue browsing", "Responsive UI"],
    outcome:
      "A confident entry point into everyday health shopping that keeps discovery and trust close together.",
    accent: { a: "#201a8b", b: "#8b83d8" },
    span: "md:col-span-4",
    badge: "Client Production",
    isProduction: true,
    gallery: [
      ["parasante.png", "Parasanté storefront"],
      ["parasante-01-products.png", "Parasanté products"],
      ["parasante-02-categories.png", "Parasanté categories"],
      ["parasante-03-contact.png", "Parasanté contact"],
      ["parasante-04-features.png", "Parasanté features"],
    ].map(([file, alt]) => ({ url: `/work/portfolio/${file}`, alt })),
  },
];
