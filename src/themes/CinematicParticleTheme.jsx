import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, Mail, Menu, X } from "lucide-react";
import ParticlePortrait from "./ParticlePortrait";
import "./CinematicParticleTheme.css";

const Link = ({ href, children, ...rest }) =>
  href ? <a href={href} target="_blank" rel="noreferrer" {...rest}>{children}</a> : null;

const Timeline = ({ items }) => (
  <ul className="cp-timeline">
    {items.map((i, n) => (
      <li key={`${i.title}-${n}`}>
        <time>{i.date}</time>
        <h3>{i.title}</h3>
        <div>
          <p>{i.subtitle || i.issuer}</p>
          {i.description && <p>{i.description}</p>}
          <Link href={i.url}>View <ArrowUpRight size={14} /></Link>
        </div>
      </li>
    ))}
  </ul>
);

export default function CinematicParticleTheme({
  profile, siteContent, hero, skills, projects, experience, education, contact,
  resumeUrl, profileImageUrl, sectionVisible, sectionOrder,
}) {
  const [open, setOpen] = useState(false);
  const [real, setReal] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef(null);
  const fail = useCallback(() => setFailed(true), []);
  useEffect(() => setFailed(false), [profileImageUrl]);

  // Fonts load on their own, so a slow font server never delays the page.
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;600;800&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("cp-in")), { threshold: 0.05 });
    root.current.querySelectorAll(".cp-reveal:not(.cp-in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [siteContent]);

  const about = siteContent.about || {};
  const footer = siteContent.footer || {};
  const certifications = siteContent.certifications || [];
  const achievements = siteContent.achievements || [];
  const custom = (siteContent.customSections || []).filter((s) => s.visible !== false);

  const sections = [
    ["about", "About me", (
      <div className="cp-about">
        <p className="cp-lead">{about.body || profile.about}</p>
        <div>
          <p>{about.extra || about.description}</p>
          <p>{(about.tags || []).join(", ")}</p>
        </div>
      </div>
    )],
    ["skills", "Technical skills", (
      <dl className="cp-skills">
        {skills.map((g) => (
          <div key={g.category}><dt>{g.category}</dt><dd>{(g.items || []).map((s) => <span key={s}>{s}</span>)}</dd></div>
        ))}
      </dl>
    )],
    ["projects", "Projects", (
      <div className="cp-projects">
        {projects.map((p, i) => (
          <article className="cp-project" key={p.id || p.name || i}
            onPointerMove={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--x", `${e.clientX - b.left}px`);
              e.currentTarget.style.setProperty("--y", `${e.clientY - b.top}px`);
            }}>
            {p.image && <img src={p.image} alt={`${p.name} preview`} loading="lazy" />}
            <h3>{p.name}</h3>
            <small>{p.type}</small>
            <p>{p.description}</p>
            <small>{(p.tags || []).join(", ")}</small>
            {(p.gallery || []).filter(Boolean).map((src) => <img key={src} src={src} alt={`${p.name} screenshot`} loading="lazy" />)}
            <div className="cp-links">
              <Link href={p.github}>GitHub</Link>
              <Link href={p.liveDemo}>Live demo</Link>
              <Link href={p.documentation}>Details</Link>
              <Link href={p.video}>Video</Link>
            </div>
          </article>
        ))}
      </div>
    )],
    ["experience", "Experience", <Timeline items={experience} />],
    education.length && ["education", "Education", <Timeline items={education} />],
    certifications.length && ["certifications", "Certifications", <Timeline items={certifications} />],
    achievements.length && ["achievements", "Achievements", <Timeline items={achievements} />],
    ...custom.map((s, i) => [s.id || `custom-${i}`, s.title || "More about me", (
      <>
        <p className="cp-text">{s.body}</p>
        {s.image && <img className="cp-shot" src={s.image} alt={s.title || ""} loading="lazy" />}
        {s.buttonText && <Link className="cp-btn" href={s.buttonUrl}>{s.buttonText}</Link>}
      </>
    )]),
    ["contact", "Contact", (
      <div className="cp-contact">
        <a className="cp-big" href={`mailto:${profile.email}`}>{contact.title || "Let’s build something"}</a>
        <p className="cp-text">{contact.message || contact.description}</p>
        <a className="cp-btn cp-solid" href={`mailto:${profile.email}`}>{contact.button || "Get in touch"}</a>
      </div>
    )],
  ].filter(Boolean);

  const socials = (
    <div className="cp-socials">
      <Link href={profile.github}>GitHub</Link>
      <Link href={profile.linkedin} aria-label="LinkedIn"><ExternalLink size={14} /> LinkedIn</Link>
      <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={20} /></a>
    </div>
  );

  return (
    <div className="cp" ref={root}>
      <header className="cp-nav">
        <a href="#home" className="cp-brand">{profile.name}</a>
        <button className="cp-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "cp-open" : ""}>
          {sections.filter(([id]) => sectionVisible(id)).map(([id, title]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{title.replace(/ me$|^Technical /, "")}</a>
          ))}
        </nav>
      </header>

      <main className="cp-main">
        <section id="home" className={`cp-hero${real || failed ? " cp-real" : ""}`}>
          <div className="cp-smoke" />
          <div className="cp-embers">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${-i * 0.9}s`, animationDuration: `${9 + (i % 7)}s` }} />
            ))}
          </div>
          <h1 className="cp-giant">DEVELOPER</h1>
          <div className="cp-stage">
            <ParticlePortrait src={profileImageUrl} onFail={fail} />
            <img src={profileImageUrl} alt={profile.name} />
          </div>
          <div className="cp-fade" />
          <div className="cp-intro">
            <p className="cp-status"><i />{hero.availability}</p>
            <p className="cp-hello">{hero.intro}</p>
            <h2>{profile.name}</h2>
            <h3>{hero.heading || profile.role}</h3>
            <p>{hero.subtitle}</p>
            <div className="cp-actions">
              <a className="cp-btn cp-solid" href="#projects">{hero.primaryButton}</a>
              <a className="cp-btn" href="#contact">{hero.secondaryButton}</a>
              <a className="cp-btn" href={resumeUrl} target="_blank" rel="noreferrer">View resume</a>
              <a className="cp-btn" href={resumeUrl} download="Yashvi_Gheewala_Resume.pdf">Download resume</a>
            </div>
            {socials}
          </div>
          {!failed && (
            <button className="cp-pill" aria-pressed={real} onClick={() => setReal(!real)}>
              {real ? "Show hologram" : "Reveal photo"}
            </button>
          )}
        </section>

        {sections.map(([id, title, body]) => (
          <section key={id} id={id} className="cp-section" style={{ order: sectionOrder(id) }} hidden={!sectionVisible(id)}>
            <div className="cp-reveal"><h2 className="cp-title">{title}</h2>{body}</div>
          </section>
        ))}
      </main>

      <footer>
        <span>{footer.text || `Designed and built by ${profile.name}.`} {footer.copyright}</span>
        <a href="#home">{footer.backToTop || "Back to top"}</a>
      </footer>
    </div>
  );
}
