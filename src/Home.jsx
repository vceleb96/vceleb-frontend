import { useEffect, useMemo, useState } from "react";
import { SHOWREEL, SHOWREEL_FILTERS } from "./showreel";
import "./portfolio.css";

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "→"}</span>;
}

function Artwork({ project, compact = false }) {
  return (
    <div className={`artwork${compact ? " artwork-compact" : ""}`}>
      <img className="artwork-image" src={project.poster} alt={`${project.title} video still`} loading={compact ? "lazy" : "eager"} />
      <span className="artwork-shade" />
      <span className="art-caption">V / VISUAL STUDY {project.id}</span>
      <span className="art-coordinate">{project.year} · {project.type.toUpperCase()}</span>
    </div>
  );
}

export default function Home() {
  const [activeFilter, setActiveFilter] = useState("Everything");
  const [selectedProject, setSelectedProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const featuredProject = SHOWREEL.find(project => project.slug === "ramayan");
  const jumpTo = id => event => {
    event.preventDefault();
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const visibleProjects = useMemo(
    () => activeFilter === "Everything" ? SHOWREEL : SHOWREEL.filter(project => project.type === activeFilter),
    [activeFilter],
  );

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = event => event.key === "Escape" && setSelectedProject(null);
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [selectedProject]);

  return (
    <main className="portfolio-shell">
      <header className="site-header">
        <a className="wordmark" href="#/" onClick={jumpTo("top")} aria-label="Vceleb home"><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(open => !open)}><span /><span /></button>
        <nav className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
          <a href="#/" onClick={jumpTo("work")}>Selected work</a>
          <a href="#/" onClick={jumpTo("about")}>About</a>
          <a href="#/" onClick={jumpTo("contact")} className="nav-contact">Let’s talk <Arrow diagonal /></a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> INDEPENDENT AI ARTIST <span className="eyebrow-line" /></div>
          <h1>Worlds made<br />of <em>what if.</em></h1>
          <p className="hero-intro">I create images, motion, and stories with AI — turning stray ideas into places you can almost step into.</p>
          <div className="hero-actions"><a className="button button-dark" href="#/" onClick={jumpTo("work")}>Explore the work <Arrow /></a><span className="hero-location">OPEN FOR COLLABORATIONS<br />WORKING EVERYWHERE</span></div>
        </div>
        <div className="hero-art-wrap" aria-label="Abstract generative art composition">
          <div className="hero-art">
            <img className="hero-art-image" src={featuredProject.poster} alt="Still from the Ramayan AI film" />
            <span className="hero-art-overlay" />
            <span className="hero-art-label">FIG. 001<br />RAMAYAN · AI FILM</span><span className="hero-art-index">V—26</span>
          </div>
          <span className="hero-side-note">GENERATIVE IMAGE · STUDY NO. 01</span>
        </div>
        <a className="scroll-cue" href="#/" onClick={jumpTo("work")}><span className="scroll-line" /> SCROLL TO EXPLORE</a>
        <div className="hero-bottom-mark">CREATIVE TECHNOLOGY <span>✳</span> HUMAN CURIOSITY</div>
      </section>

      <section className="work-section section-pad" id="work">
        <div className="section-topline"><span>01 / SELECTED WORK</span><span>IMAGINED · DIRECTED · MADE WITH AI</span></div>
        <div className="work-heading-row"><div><p className="eyebrow eyebrow-muted">A FEW WORLDS I’VE BEEN BUILDING</p><h2>Made to make<br /><em>you feel.</em></h2></div><p className="work-description">Twenty-four short pieces, from story-led films and animation to product spots and motion studies. Open any frame to watch the full clip.</p></div>
        <div className="filter-row" role="group" aria-label="Filter projects">
          {SHOWREEL_FILTERS.map(filter => <button key={filter} className={`filter-button${activeFilter === filter ? " filter-active" : ""}`} onClick={() => setActiveFilter(filter)} type="button" aria-pressed={activeFilter === filter}>{filter}<span>{String(filter === "Everything" ? SHOWREEL.length : SHOWREEL.filter(project => project.type === filter).length).padStart(2, "0")}</span></button>)}
        </div>
        <div className="project-grid">
          {visibleProjects.map(project => <button className="project-card" key={project.id} type="button" onClick={() => setSelectedProject(project)} aria-label={`Play ${project.title}`}>
            <Artwork project={project} compact />
            <span className="project-meta"><span>{project.type} <b>·</b> {project.year}</span><Arrow diagonal /></span>
            <span className="project-title">{project.title}</span>
          </button>)}
        </div>
        <div className="work-footnote"><span>MORE EXPERIMENTS ARE ALWAYS IN PROGRESS</span><span>SCROLL, FILTER, OPEN A WORLD ↗</span></div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-aside"><span>02 / THE PRACTICE</span><span className="manifesto-star">✳</span></div>
        <div className="manifesto-content"><p className="eyebrow">A HUMAN POINT OF VIEW, WITH NEW TOOLS</p><h2>AI can make<br />almost anything.<br /><em>Meaning is still made by us.</em></h2><p className="manifesto-copy">My process blends image models, motion tools, and a lot of deliberate editing. The technology is part of the palette; the story, taste, and decisions are what make the work mine.</p><a href="#/" onClick={jumpTo("contact")} className="text-link">A little more about the process <Arrow diagonal /></a></div>
        <div className="manifesto-side-art"><span>IDEA</span><i>✳</i><span>IMAGE</span><i>✳</i><span>FEELING</span></div>
      </section>

      <section className="process-strip" aria-label="Creative process"><div><span>01</span><b>Start with a feeling</b></div><span className="process-arrow">→</span><div><span>02</span><b>Build a world</b></div><span className="process-arrow">→</span><div><span>03</span><b>Shape every frame</b></div><span className="process-arrow">→</span><div><span>04</span><b>Make it mean something</b></div></section>

      <section className="contact-section" id="contact"><div className="contact-kicker">03 / HAVE A GOOD IDEA?</div><div className="contact-main"><h2>Let’s make<br /><em>something felt.</em></h2><a href="mailto:hello@vceleb.in" className="contact-circle" aria-label="Email Vceleb">SAY HELLO <Arrow diagonal /></a></div><div className="contact-bottom"><span>OPEN TO CREATIVE COLLABORATIONS</span><a href="mailto:hello@vceleb.in">hello@vceleb.in <Arrow diagonal /></a></div></section>

      <footer className="site-footer"><a className="wordmark footer-wordmark" href="#/" onClick={jumpTo("top")}><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a><span>INDEPENDENT AI ARTIST · © 2026</span><div className="footer-links"><a href="mailto:hello@vceleb.in">Contact <Arrow diagonal /></a></div></footer>

      {selectedProject && <div className="project-modal-backdrop" role="presentation" onClick={() => setSelectedProject(null)}><section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={event => event.stopPropagation()}><button className="modal-close" type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)}>×</button><video className="modal-video" src={selectedProject.video} poster={selectedProject.poster} controls autoPlay playsInline /><div className="modal-detail"><div><p className="eyebrow eyebrow-muted">{selectedProject.type} · {selectedProject.year} · V / {selectedProject.id}</p><h2 id="modal-title">{selectedProject.title}</h2></div><p>{selectedProject.note}<br /><span className="modal-placeholder-note">Made with AI tools · original showreel clip</span></p></div></section></div>}
    </main>
  );
}
