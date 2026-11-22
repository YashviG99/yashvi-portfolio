import { useEffect, useState } from "react";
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

  // LOAD PUBLISHED WEBSITE CONTENT
  useEffect(() => {
    // Admin pages do not need public content fetching.
    if (currentPath.startsWith("/admin")) {
      setProfileLoading(false);
      return;
    }

    let isActive = true;

    // LOAD PROFILE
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

    // LOAD PUBLISHED WEBSITE CONTENT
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

  // HERO CONTENT WITH DEFAULT FALLBACKS
  const hero = siteContent.hero || {};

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

  return (
    <div className="portfolio">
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
          <a href="#contact">Contact</a>
        </nav>

        {/* RESUME OPTIONS */}
        <div className="resume-actions">
          <a
            className="nav-resume"
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={15} />
            View Resume
          </a>

          <a
            className="nav-resume download-resume"
            href={profile.resume}
            download="Yashvi_Gheewala_Resume.pdf"
          >
            <Download size={15} />
            Download
          </a>
        </div>
      </header>

      <main>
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

                <span className="card-menu">
                  •••
                </span>
              </div>

              <div className="avatar-placeholder">
                <img
                  src="/profile.jpeg"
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
        >
          <SectionHeading
            eyebrow="A LITTLE ABOUT ME"
            title={
              <>
                Curious mind.{" "}
                <span className="gradient-text">
                  Builder's mindset.
                </span>
              </>
            }
            description="A little context about the person behind the code."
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
            <div className="about-mark">
              “
            </div>

            <div>
              <p className="about-main">
                {profile.about}
              </p>

              <p className="about-description">
                My interests include backend development,
                application architecture, data structures and
                building products that solve meaningful problems.
                I enjoy learning by experimenting, collaborating
                with teams and continuously improving my
                engineering skills.
              </p>

              <div className="about-tags">
                <span>Problem Solver</span>
                <span>Team Collaborator</span>
                <span>Continuous Learner</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* SKILLS */}
        <section
          className="section-container content-section"
          id="skills"
        >
          <SectionHeading
            eyebrow="MY TOOLKIT"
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
            {skills.map((group, index) => {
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
        >
          <SectionHeading
            eyebrow="SELECTED WORK"
            title={
              <>
                Ideas brought to{" "}
                <span className="gradient-text">
                  life.
                </span>
              </>
            }
            description="A selection of projects that reflect my interests and engineering journey."
          />

          <div className="projects-list">
            {projects.map((project, index) => (
              <motion.article
                className={`project-card ${project.accent}`}
                key={project.number}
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
                  {project.number}
                </span>

                <div className="project-info">
                  <span className="project-type">
                    {project.type}
                  </span>

                  <h3>{project.name}</h3>

                  <p>{project.description}</p>

                  <div className="project-tags">
                    {project.tags.map((tag) => (
                      <span key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="project-link"
                  aria-label={`View ${project.name} on GitHub`}
                >
                  <ArrowUpRight size={22} />
                </a>
              </motion.article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section
          className="section-container content-section"
          id="experience"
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
            <motion.div
              className="timeline-item"
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{
                once: true,
              }}
            >
              <div className="timeline-dot" />

              <span className="timeline-date">
                2026 — PRESENT
              </span>

              <h3>GirlScript Summer of Code</h3>

              <p className="timeline-subtitle">
                Open-source contributor
              </p>

              <p>
                Contributing to open-source projects and
                learning through collaborative development.
              </p>
            </motion.div>

            <motion.div
              className="timeline-item"
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{
                once: true,
              }}
            >
              <div className="timeline-dot" />

              <span className="timeline-date">
                2024 — 2028
              </span>

              <h3>
                B.Tech — Information Technology
              </h3>

              <p className="timeline-subtitle">
                Dr. D. Y. Patil College of Engineering,
                Akurdi, Pune
              </p>

              <p>
                Building a foundation in computer science,
                software engineering and problem-solving.
              </p>
            </motion.div>
          </div>
        </section>

        {/* CONTACT */}
        <section
          className="section-container content-section contact-section"
          id="contact"
        >
          <SectionHeading
            eyebrow="LET'S CONNECT"
            title={
              <>
                Have an idea? Let's{" "}
                <span className="gradient-text">
                  build it.
                </span>
              </>
            }
            description="I'm open to meaningful opportunities, collaborations and conversations about technology."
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
              Have a project, opportunity or just want to say hello?
            </p>

            <a
              href={`mailto:${profile.email}`}
              className="button-primary contact-button"
            >
              Get in touch
              <ArrowUpRight size={18} />
            </a>
          </motion.div>

          <div className="social-links">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              <Code2 size={18} />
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
          Designed & built with care by {profile.name}.
        </p>

        <a href="#home" className="back-top">
          BACK TO TOP ↑
        </a>
      </footer>
    </div>
  );
}

export default App;