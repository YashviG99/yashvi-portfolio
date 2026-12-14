import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";

import PortfolioEditor from "./pages/PortfolioEditor";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ContentManager from "./pages/ContentManager";

import { motion } from "framer-motion";

import {
  ArrowDown,
  ArrowUpRight,
  Mail,
  MapPin,
  Download,
  Code2,
  Database,
  Terminal,
  Layers3,
  ExternalLink,
  Sparkles,
} from "lucide-react";

import "./App.css";

const CinematicParticleTheme = lazy(() => import("./themes/CinematicParticleTheme"));

// DEFAULT PROFILE
const defaultProfile = {
  name: "Yashvi Gheewala",
  role: "Software Developer",
  tagline: "Building digital experiences with logic, creativity & purpose.",
  about:
    "I'm an Information Technology undergraduate who enjoys transforming ideas into practical software solutions.",
  location: "Pune, India",
  email: "yashvi.gheewala@gmail.com",
  github: "https://github.com/YashviG99",
  linkedin: "https://www.linkedin.com/in/yashvi-gheewala-733410332",
  resume: "/Yashvi_Gheewala_Resume.pdf",
};

// DEFAULT SKILLS
const skills = [
  {
    category: "Languages",
    icon: Code2,
    items: ["Java", "Python", "JavaScript", "C++"],
  },
  {
    category: "Backend",
    icon: Terminal,
    items: ["Spring Boot", "Node.js", "REST APIs"],
  },
  {
    category: "Frontend",
    icon: Layers3,
    items: ["Angular", "React", "HTML", "CSS"],
  },
  {
    category: "Database & Tools",
    icon: Database,
    items: ["MySQL", "MongoDB", "Git", "Postman"],
  },
];

// DEFAULT PROJECTS
const projects = [
  {
    number: "01",
    name: "RakshaGrid",
    type: "Smart India Hackathon · Disaster Management",
    description:
      "A GIS-enabled decision support platform designed to identify multi-hazard red zones, assess safe relocation sites and prioritize vulnerable habitations.",
    tags: ["Python", "MCDA", "Risk Scoring", "GIS"],
    accent: "violet",
    github: "https://github.com/YashviG99",
  },
  {
    number: "02",
    name: "EmailGuardian",
    type: "Security-focused Project",
    description:
      "A project focused on helping users identify potentially suspicious emails and understand email-related security risks.",
    tags: ["JavaScript", "Backend", "Security"],
    accent: "blue",
    github: "https://github.com/YashviG99",
  },
  {
    number: "03",
    name: "Intent Recovery System",
    type: "Software Development",
    description:
      "A software project focused on recovering and interpreting user intent through structured application logic.",
    tags: ["Java", "APIs", "Problem Solving"],
    accent: "pink",
    github: "https://github.com/YashviG99",
  },
];

// DEFAULT EXPERIENCE
const defaultExperience = [
                {
                  date: "2026 — PRESENT",
                  title: "GirlScript Summer of Code",
                  subtitle: "Open-source contributor",
                  description:
                    "Contributing to open-source projects and learning through collaborative development.",
                },
                {
                  date: "2024 — 2028",
                  title: "B.Tech — Information Technology",
                  subtitle:
                    "Dr. D. Y. Patil College of Engineering, Akurdi, Pune",
                  description:
                    "Building a foundation in computer science, software engineering and problem-solving.",
                },
              ];

// ANIMATION
const reveal = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
    },
  },
};

// SECTION HEADING
function SectionHeading({ eyebrow, title, description }) {
  return (
    <motion.div
      className="section-heading"
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true,
        amount: 0.2,
      }}
    >
      <span className="eyebrow">{eyebrow}</span>

      <h2>{title}</h2>

      {description && <p>{description}</p>}
    </motion.div>
  );
}

// MAIN APP
function App() {
  const currentPath = window.location.pathname;

  const [profile, setProfile] = useState(defaultProfile);
  const [siteContent, setSiteContent] = useState({});

  const [profileLoading, setProfileLoading] = useState(true);

  // SEO SETTINGS
  useEffect(() => {
    const seo = siteContent.seo || {};

    if (seo.title) {
      document.title = seo.title;
    }

    const setMeta = (name, value, property = false) => {
      if (!value) return;

      const selector = property
        ? `meta[property="${name}"]`
        : `meta[name="${name}"]`;

      let node = document.head.querySelector(selector);

      if (!node) {
        node = document.createElement("meta");

        if (property) {
          node.setAttribute("property", name);
        } else {
          node.setAttribute("name", name);
        }

        document.head.appendChild(node);
      }

      node.setAttribute("content", value);
    };

    setMeta("description", seo.description);
    setMeta("keywords", seo.keywords);
    setMeta("og:title", seo.title, true);
    setMeta("og:description", seo.description, true);
    setMeta("og:image", seo.ogImage, true);

    if (seo.favicon) {
      let icon = document.querySelector("link[rel='icon']");

      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }

      icon.href = seo.favicon;
    }
  }, [siteContent.seo]);

  // PORTFOLIO STUDIO LIVE PREVIEW
  useEffect(() => {
    const receive = (event) => {
      if (event.origin !== window.location.origin) return;

      if (
        event.data?.type === "portfolio-studio-preview" &&
        event.data.content
      ) {
        setSiteContent(event.data.content);
      }
    };

    window.addEventListener("message", receive);

    return () => {
      window.removeEventListener("message", receive);
    };
  }, []);

  // VISITOR ANALYTICS
  useEffect(() => {
    if (currentPath.startsWith("/admin")) return;

    const visitorKey = "ys_portfolio_visitor";

    let visitorId = localStorage.getItem(visitorKey);

    if (!visitorId) {
      visitorId =
        crypto.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      localStorage.setItem(visitorKey, visitorId);
    }

    const ua = navigator.userAgent;

    const device_type = /tablet|ipad/i.test(ua)
      ? "tablet"
      : /mobile|android|iphone/i.test(ua)
        ? "mobile"
        : "desktop";

    const log = async (event_type, target = null) => {
      try {
        await supabase
          .from("portfolio_analytics_events")
          .insert({
            event_type,
            page_path: location.pathname,
            target,
            visitor_id: visitorId,
            device_type,
            referrer: document.referrer
              ? new URL(document.referrer).hostname
              : null,
          });
      } catch {
        // Analytics is optional.
      }
    };

    log("page_view");

    const clickHandler = (event) => {
      const link = event.target.closest("a");

      if (!link) return;

      const href = link.getAttribute("href") || "";

      if (/resume|\.pdf/i.test(href)) {
        log("resume_download", href);
      } else if (
        /github|demo|project/i.test(href) ||
        link.closest(".project-card, .cp-project")
      ) {
        log("project_click", href);
      } else if (href.startsWith("mailto:")) {
        log("contact_click", href);
      }
    };

    document.addEventListener("click", clickHandler);

    return () => {
      document.removeEventListener("click", clickHandler);
    };
  }, [currentPath]);

  // LOAD PUBLISHED PROFILE AND WEBSITE CONTENT
  useEffect(() => {
    if (currentPath.startsWith("/admin")) {
      setProfileLoading(false);
      return;
    }

    let isActive = true;

    const loadPublishedProfile = async () => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("is_published", true)
          .order("updated_at", {
            ascending: false,
          })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (isActive && data) {
          setProfile({
            name: data.name || defaultProfile.name,
            role: data.role || defaultProfile.role,
            tagline: data.tagline || defaultProfile.tagline,
            about: data.about || defaultProfile.about,
            location: data.location || defaultProfile.location,
            email: data.email || defaultProfile.email,
            github: data.github || defaultProfile.github,
            linkedin: data.linkedin || defaultProfile.linkedin,
            resume: data.resume_url || defaultProfile.resume,
          });
        }
      } catch (error) {
        console.error(
          "Unable to load published profile:",
          error
        );
      }
    };

    const loadPublishedContent = async () => {
      try {
        const { data, error } = await supabase
          .from("portfolio_content")
          .select("content")
          .eq("status", "published")
          .maybeSingle();

        if (error) throw error;

        if (isActive && data?.content) {
          setSiteContent(data.content);
        }
      } catch (error) {
        console.error(
          "Unable to load published website content:",
          error
        );
      }
    };

    const loadWebsite = async () => {
      try {
        await Promise.all([
          loadPublishedProfile(),
          loadPublishedContent(),
        ]);
      } finally {
        if (isActive) {
          setProfileLoading(false);
        }
      }
    };

    loadWebsite();

    return () => {
      isActive = false;
    };
  }, [currentPath]);

  // ADMIN ROUTES
  if (currentPath === "/admin") {
    return <AdminLogin />;
  }

  if (currentPath === "/admin/dashboard") {
    return <AdminDashboard />;
  }

  if (currentPath === "/admin/portfolio") {
    return <PortfolioEditor />;
  }

  if (currentPath === "/admin/content") {
    return <ContentManager />;
  }

  // HERO AND WEBSITE CONTENT
  const hero = siteContent.hero || {};

  const publicResumeUrl =
    siteContent.assets?.resumeUrl || profile.resume;

  const publicProfileImageUrl =
    siteContent.assets?.profileImageUrl || "/profile.jpeg";

  const liveSkills = (siteContent.skills || skills).map((group) => ({
    ...group,
    icon:
      typeof group.icon === "string"
        ? ({
            Languages: Code2,
            Backend: Terminal,
            Frontend: Layers3,
            "Database & Tools": Database,
          }[group.icon] || Code2)
        : group.icon || Code2,
  }));

  const liveProjects = siteContent.projects || projects;

  const liveExperience = siteContent.experience || null;

  const aboutContent = siteContent.about || {};

  const contactContent = siteContent.contact || {};

  const footerContent = siteContent.footer || {};

  const visibleSections = siteContent.sections || [];

  const sectionVisible = (id) =>
    visibleSections.find((item) => item.id === id)?.visible !== false;

  const sectionOrder = (id) => {
    const index = visibleSections.findIndex(
      (item) => item.id === id
    );

    return index < 0 ? 100 : index;
  };

  const appearance = siteContent.appearance || {};
  const presetPalettes = {
    sawad: { background: "#10100f", surface: "#191a17", accent: "#d8ff3e", secondary: "#a9cc20", text: "#f5f5ef", muted: "#b6b8aa", border: "#34382a", buttonText: "#11120d", font: "Space Grotesk" },
    tajmirul: { background: "#101010", surface: "#191919", accent: "#c7ff4a", secondary: "#8fc72c", text: "#f4f4f0", muted: "#a5a59d", border: "#30322a", buttonText: "#101010", font: "Inter" },
    aanand: { background: "#f2eee7", surface: "#fbf9f4", accent: "#315344", secondary: "#9b6d45", text: "#20251f", muted: "#686b62", border: "#d9d2c6", buttonText: "#ffffff", font: "Georgia" },
  };
  const palette = presetPalettes[appearance.theme] || appearance;

  const portfolioStyle = {
    "--portfolio-bg": palette.background || "#090912",
    "--portfolio-surface": palette.surface || "#11111f",
    "--portfolio-accent": palette.accent || "#8b5cf6",
    "--portfolio-text": palette.text || "#f5f3ff",
    "--portfolio-font": palette.font || "Inter",
    "--portfolio-base-size": `${appearance.baseSize || 16}px`,
    "--portfolio-content-width": `${appearance.contentWidth || 1160}px`,
    "--portfolio-section-spacing": `${appearance.sectionSpacing || 100}px`,
    "--portfolio-muted": palette.muted || "#a5a1b8",
    "--portfolio-border": palette.border || "#28243a",
    "--portfolio-secondary": palette.secondary || "#6d28d9",
    "--portfolio-button-text": palette.buttonText || "#ffffff",
    "--portfolio-heading-size": `${appearance.headingSize || 56}px`,
    "--portfolio-radius": `${appearance.borderRadius || 18}px`,
    "--portfolio-button-radius": `${appearance.buttonRadius || 12}px`,
    "--portfolio-animation-duration": `${appearance.animationDuration || 0.65}s`,
  };

  const heroIntroduction =
    hero.intro ||
    `Hello, I'm ${profile.name.split(" ")[0]} 👋`;

  const heroHeading = hero.heading || null;

  const heroSubtitle =
    hero.subtitle ||
    `${profile.tagline} I'm an Information Technology student passionate about software development, backend engineering and solving real-world problems.`;

  const heroAvailability =
    hero.availability || "OPEN TO OPPORTUNITIES";

  const heroPrimaryButton =
    hero.primaryButton || "Explore my work";

  const heroSecondaryButton =
    hero.secondaryButton || "Let's connect";

  if (profileLoading) {
    return (
      <div className="editor-loading">
        Loading portfolio...
      </div>
    );
  }

  // FIFTH THEME: same CMS data, separate component
  if (appearance.theme === "cinematic-particle") {
    return (
      <Suspense fallback={<div className="editor-loading">Loading portfolio...</div>}>
        <CinematicParticleTheme
          profile={profile}
          siteContent={siteContent}
          hero={{
            intro: heroIntroduction,
            heading: heroHeading,
            subtitle: heroSubtitle,
            availability: heroAvailability,
            primaryButton: heroPrimaryButton,
            secondaryButton: heroSecondaryButton,
          }}
          skills={liveSkills}
          projects={liveProjects}
          experience={liveExperience || defaultExperience}
          education={siteContent.education || []}
          contact={contactContent}
          resumeUrl={publicResumeUrl}
          profileImageUrl={siteContent.assets?.profileImageUrl || "/yashvi-cutout.webp"}
          sectionVisible={sectionVisible}
          sectionOrder={sectionOrder}
        />
      </Suspense>
    );
  }

  return (
    <div
      className={`portfolio theme-${appearance.mode || "dark"} design-${appearance.theme || "current"}`}
      style={portfolioStyle}
    >
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand">
          Y<span>.</span>
        </a>

        <nav>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Journey</a>

          {siteContent.education?.length > 0 && (
            <a href="#education">Education</a>
          )}

          {siteContent.certifications?.length > 0 && (
            <a href="#certifications">Certifications</a>
          )}
        </nav>

        {/* RESUME OPTIONS */}
        <div className="resume-actions">
          <a
            className="nav-resume"
            href={publicResumeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={15} />
            View Resume
          </a>

          <a
            className="nav-resume download-resume"
            href={publicResumeUrl}
            download="Yashvi_Gheewala_Resume.pdf"
          >
            <Download size={15} />
            Download
          </a>
        </div>
      </header>

      <main className="portfolio-main">
        {/* HERO */}
        <section
          className="hero section-container"
          id="home"
        >
          <motion.div
            className="hero-content"
            initial={{
              opacity: 0,
              y: 30,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
            }}
          >
            <div className="availability">
              <span className="availability-dot" />
              {heroAvailability}
            </div>

            <p className="hero-intro">
              {heroIntroduction}
            </p>

            <h1>
              {heroHeading ? (
                heroHeading
              ) : (
                <>
                  I turn ideas into
                  <span className="gradient-text">
                    {" "}meaningful
                  </span>
                  <br />
                  digital solutions.
                </>
              )}
            </h1>

            <p className="hero-description">
              {heroSubtitle}
            </p>

            <div className="hero-actions">
              <a
                href="#projects"
                className="button-primary"
              >
                {heroPrimaryButton}
                <ArrowUpRight size={17} />
              </a>

              <a
                href="#contact"
                className="button-secondary"
              >
                {heroSecondaryButton}
                <Mail size={17} />
              </a>
            </div>

            <div className="hero-meta">
              <span>
                <MapPin size={15} />
                {profile.location}
              </span>

              <span className="meta-divider" />

              <span>
                <Sparkles size={15} />
                Always learning & building
              </span>
            </div>
          </motion.div>

          {/* PROFILE CARD */}
          <motion.div
            className="hero-visual"
            initial={{
              opacity: 0,
              scale: 0.9,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.9,
              delay: 0.2,
            }}
          >
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="profile-card">
              <div className="profile-card-top">
                <span className="card-indicator" />
                <span>DEVELOPER PROFILE</span>
                <span className="card-menu">•••</span>
              </div>

              <div className="avatar-placeholder">
                <img
                  src={publicProfileImageUrl}
                  alt="Yashvi Gheewala"
                  className="profile-photo"
                />
              </div>

              <h3>{profile.name}</h3>
              <p>{profile.role}</p>

              <div className="profile-divider" />

              <div className="profile-stats">
                <div>
                  <strong>03+</strong>
                  <span>Projects</span>
                </div>

                <div>
                  <strong>04+</strong>
                  <span>Tech areas</span>
                </div>

                <div>
                  <strong>∞</strong>
                  <span>Curiosity</span>
                </div>
              </div>

              <div className="floating-code">
                <span>01</span> const passion = "building";
              </div>
            </div>
          </motion.div>

          <a
            href="#about"
            className="scroll-indicator"
          >
            <ArrowDown size={16} />
            SCROLL TO EXPLORE
          </a>
        </section>

        {/* ABOUT */}
        <section
          className="section-container content-section"
          id="about"
          style={{ order: sectionOrder("about") }}
          hidden={!sectionVisible("about")}
        >
          <SectionHeading
            eyebrow={aboutContent.eyebrow || "A LITTLE ABOUT ME"}
            title={
              aboutContent.title || (
                <>
                  Curious mind.{" "}
                  <span className="gradient-text">
                    Builder's mindset.
                  </span>
                </>
              )
            }
            description={
              aboutContent.description ||
              "A little context about the person behind the code."
            }
          />

          <motion.div
            className="about-card"
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
            }}
          >
            <div className="about-mark">“</div>

            <div>
              <p className="about-main">
                {aboutContent.body || profile.about}
              </p>

              <p className="about-description">
                {aboutContent.extra ||
                  "My interests include backend development, application architecture, data structures and building products that solve meaningful problems."}
              </p>

              <div className="about-tags">
                {(
                  aboutContent.tags || [
                    "Problem Solver",
                    "Team Collaborator",
                    "Continuous Learner",
                  ]
                ).map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* SKILLS */}
        <section
          className="section-container content-section"
          id="skills"
          style={{ order: sectionOrder("skills") }}
          hidden={!sectionVisible("skills")}
        >
          <SectionHeading
            eyebrow={siteContent.skillsHeading?.eyebrow || "MY TOOLKIT"}
            title={
              <>
                Technologies I{" "}
                <span className="gradient-text">
                  work with.
                </span>
              </>
            }
            description="Tools and technologies I use to turn concepts into working products."
          />

          <div className="skills-grid">
            {liveSkills.map((group, index) => {
              const Icon = group.icon;

              return (
                <motion.div
                  className="skill-card"
                  key={group.category}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{
                    once: true,
                  }}
                  transition={{
                    delay: index * 0.1,
                  }}
                >
                  <div className="skill-icon">
                    <Icon size={21} />
                  </div>

                  <h3>{group.category}</h3>

                  <div className="skill-list">
                    {group.items.map((item) => (
                      <span key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* PROJECTS */}
        <section
          className="section-container content-section"
          id="projects"
          style={{ order: sectionOrder("projects") }}
          hidden={!sectionVisible("projects")}
        >
          <SectionHeading
            eyebrow={siteContent.projectsHeading?.eyebrow || "SELECTED WORK"}
            title={
              <>
                Ideas brought to{" "}
                <span className="gradient-text">
                  life.
                </span>
              </>
            }
            description={
              siteContent.projectsHeading?.description ||
              "A selection of projects that reflect my interests and engineering journey."
            }
          />

          <div className="projects-list">
            {liveProjects.map((project, index) => (
              <motion.article
                className={`project-card ${project.accent || ""}`}
                key={project.id || project.name || project.number}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.1,
                }}
              >
                <span className="project-number">
                  {project.number ||
                    String(index + 1).padStart(2, "0")}
                </span>

                <div className="project-info">
                  <span className="project-type">
                    {project.type}
                  </span>

                  <h3>{project.name}</h3>

                  <p>{project.description}</p>

                  <div className="project-tags">
                    {(project.tags || []).map((tag) => (
                      <span key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {project.image && (
                  <img
                    className="project-cover"
                    src={project.image}
                    alt={`${project.name} preview`}
                    loading="lazy"
                  />
                )}

                {Array.isArray(project.gallery) &&
                  project.gallery
                    .filter(Boolean)
                    .map((src, i) => (
                      <img
                        className="project-gallery-image"
                        key={`${project.name}-gallery-${i}`}
                        src={src}
                        alt={`${project.name} screenshot ${i + 1}`}
                        loading="lazy"
                      />
                    ))}

                {/* PROJECT ACTIONS */}
                <div className="project-actions">
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-github"
                      aria-label="View project on GitHub"
                      title="View on GitHub"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="21"
                        height="21"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                       <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.5-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
                      </svg>
                    </a>
                  )}

                  {project.liveDemo && (
                    <a
                      href={project.liveDemo}
                      target="_blank"
                      rel="noreferrer"
                      className="project-link"
                    >
                      Live demo <ArrowUpRight size={17} />
                    </a>
                  )}

                  {project.documentation && (
                    <a
                      href={project.documentation}
                      target="_blank"
                      rel="noreferrer"
                      className="project-link"
                    >
                      Details <ArrowUpRight size={17} />
                    </a>
                  )}

                  {project.video && (
                    <a
                      href={project.video}
                      target="_blank"
                      rel="noreferrer"
                      className="project-link"
                    >
                      Video <ArrowUpRight size={17} />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section
          className="section-container content-section"
          id="experience"
          style={{ order: sectionOrder("experience") }}
          hidden={!sectionVisible("experience")}
        >
          <SectionHeading
            eyebrow="MY JOURNEY"
            title={
              <>
                Learning, building &{" "}
                <span className="gradient-text">
                  growing.
                </span>
              </>
            }
            description="Experiences and milestones shaping my journey as a developer."
          />

          <div className="timeline">
            {(
              liveExperience || defaultExperience
            ).map((item, index) => (
              <motion.div
                className="timeline-item"
                key={`${item.title}-${index}`}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: true,
                }}
              >
                <div className="timeline-dot" />

                <span className="timeline-date">
                  {item.date}
                </span>

                <h3>{item.title}</h3>

                <p className="timeline-subtitle">
                  {item.subtitle}
                </p>

                <p>{item.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* EDUCATION */}
        {(siteContent.education || []).length > 0 && (
          <section
            className="section-container content-section"
            id="education"
            style={{ order: sectionOrder("education") }}
            hidden={!sectionVisible("education")}
          >
            <SectionHeading
              eyebrow="EDUCATION"
              title={
                <>
                  Academic{" "}
                  <span className="gradient-text">
                    background.
                  </span>
                </>
              }
              description="Learning foundations and academic milestones."
            />

            <div className="timeline">
              {siteContent.education.map((item, index) => (
                <motion.div
                  className="timeline-item"
                  key={`${item.title}-${index}`}
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{
                    once: true,
                  }}
                >
                  <div className="timeline-dot" />

                  <span className="timeline-date">
                    {item.date}
                  </span>

                  <h3>{item.title}</h3>

                  <p className="timeline-subtitle">
                    {item.subtitle}
                  </p>

                  <p>{item.description}</p>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}
        {(siteContent.certifications || []).length > 0 && (
          <section
            className="section-container content-section"
            id="certifications"
            style={{ order: sectionOrder("certifications") }}
            hidden={!sectionVisible("certifications")}
          >
            <SectionHeading
              eyebrow="CERTIFICATIONS"
              title={
                <>
                  Learning &{" "}
                  <span className="gradient-text">
                    recognition.
                  </span>
                </>
              }
              description="Courses, credentials and professional development."
            />

            <div className="skills-grid">
              {siteContent.certifications.map((item, index) => (
                <article
                  className="skill-card"
                  key={`${item.title}-${index}`}
                >
                  <h3>{item.title}</h3>

                  <p>
                    {item.issuer}{" "}
                    {item.date ? `· ${item.date}` : ""}
                  </p>

                  {item.url && (
                    <a
                      className="project-link"
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View credential <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ACHIEVEMENTS */}
        {(siteContent.achievements || []).length > 0 && (
          <section
            className="section-container content-section"
            id="achievements"
            style={{ order: sectionOrder("achievements") }}
            hidden={!sectionVisible("achievements")}
          >
            <SectionHeading
              eyebrow="ACHIEVEMENTS"
              title={
                <>
                  Milestones &{" "}
                  <span className="gradient-text">
                    highlights.
                  </span>
                </>
              }
              description="Selected accomplishments and recognitions."
            />

            <div className="timeline">
              {siteContent.achievements.map((item, index) => (
                <div
                  className="timeline-item"
                  key={`${item.title}-${index}`}
                >
                  <span className="timeline-date">
                    {item.date}
                  </span>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Learn more
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CUSTOM SECTIONS */}
        {(siteContent.customSections || [])
          .filter((section) => section.visible !== false)
          .map((section, index) => (
            <section
              className="section-container content-section custom-content-section"
              id={`custom-${section.id || index}`}
              style={{
                order: sectionOrder(
                  section.id || `custom-${index}`
                ),
              }}
              key={section.id || index}
            >
              <SectionHeading
                eyebrow={section.eyebrow || "MORE"}
                title={section.title || "More about me"}
                description={section.body || ""}
              />

              {section.image && (
                <img
                  className="custom-section-image"
                  src={section.image}
                  alt={section.title || "Portfolio section"}
                  loading="lazy"
                />
              )}

              {section.buttonText && section.buttonUrl && (
                <a
                  className="button-primary"
                  href={section.buttonUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {section.buttonText}
                  <ArrowUpRight size={17} />
                </a>
              )}
            </section>
          ))}

        {/* CONTACT */}
        <section
          className="section-container content-section contact-section"
          id="contact"
          style={{ order: sectionOrder("contact") }}
          hidden={!sectionVisible("contact")}
        >
          <SectionHeading
            eyebrow={contactContent.eyebrow || "LET'S CONNECT"}
            title={
              <>
                Have an idea? Let's{" "}
                <span className="gradient-text">
                  build it.
                </span>
              </>
            }
            description={
              contactContent.description ||
              "I'm open to meaningful opportunities, collaborations and conversations about technology."
            }
          />

          <motion.div
            className="contact-card"
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
            }}
          >
            <p>
              {contactContent.message ||
                "Have a project, opportunity or just want to say hello?"}
            </p>

            <a
              href={`mailto:${profile.email}`}
              className="button-primary contact-button"
            >
              {contactContent.button || "Get in touch"}
              <ArrowUpRight size={18} />
            </a>
          </motion.div>

          <div className="social-links">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              <svg
               xmlns="http://www.w3.org/2000/svg"
               width="18"
               height="18"
               viewBox="0 0 24 24"
               fill="currentColor"
               aria-hidden="true"
              >
               <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.5-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
              </svg>
              GitHub
            </a>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} />
              LinkedIn
            </a>

            <a href={`mailto:${profile.email}`}>
              <Mail size={18} />
              Email
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="brand">
          Y<span>.</span>
        </a>

        <p>
          {footerContent.text ||
            `Designed & built with care by ${profile.name}.`}{" "}
          {footerContent.copyright && (
            <span>{footerContent.copyright}</span>
          )}
        </p>

        <a href="#home" className="back-top">
          {footerContent.backToTop || "BACK TO TOP ↑"}
        </a>
      </footer>
    </div>
  );
}

export default App;