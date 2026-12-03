import { useCallback, useEffect, useMemo, useState } from "react";
import { SHOWREEL, SHOWREEL_FILTERS } from "./showreel";
import "./portfolio.css";
import api from "./api";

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
  const [projectOrder, setProjectOrder] = useState(() => SHOWREEL.map(project => project.slug));
  const [projectTitles, setProjectTitles] = useState({});
  const [projectTypes, setProjectTypes] = useState({});
  const [orderStatus, setOrderStatus] = useState("Checking live order");
  const [activeFilter, setActiveFilter] = useState("Everything");
  const [selectedProject, setSelectedProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [briefType, setBriefType] = useState("AI film");
  const [briefMood, setBriefMood] = useState("Cinematic");
  const [briefIdea, setBriefIdea] = useState("");
  const [briefDeliverables, setBriefDeliverables] = useState(["Hero film"]);
  const [briefProjectSlug, setBriefProjectSlug] = useState(null);
  const [briefCopied, setBriefCopied] = useState(false);
  const [heroProjectSlug, setHeroProjectSlug] = useState(null);
  const briefTypes = ["AI film", "Brand campaign", "Visual world"];
  const briefMoods = ["Cinematic", "Surreal", "Playful", "Human"];
  const deliverableOptions = ["Hero film", "Social cutdowns", "Key visuals"];
  const toggleDeliverable = item => setBriefDeliverables(items => items.includes(item) ? items.filter(value => value !== item) : [...items, item]);
  const copyBrief = () => navigator.clipboard.writeText(briefText).then(() => {
    setBriefCopied(true);
    window.setTimeout(() => setBriefCopied(false), 2200);
  }).catch(() => setBriefCopied(false));
  const jumpTo = id => event => {
    event.preventDefault();
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const orderedShowreel = useMemo(() => {
    const orderIndex = new Map(projectOrder.map((slug, index) => [slug, index]));
    return SHOWREEL
      .filter(project => orderIndex.has(project.slug))
      .map(project => ({
        ...project,
        title: projectTitles[project.slug] || project.title,
        type: projectTypes[project.slug] || project.type,
      }))
      .sort((a, b) => orderIndex.get(a.slug) - orderIndex.get(b.slug));
  }, [projectOrder, projectTitles, projectTypes]);
  const recommendedSlug = briefType === "Brand campaign"
    ? (briefMood === "Playful" ? "tvc-sports" : "tvc-ethnic")
    : briefType === "Visual world"
      ? (briefMood === "Playful" ? "2d-cartoon" : "upscaled-4k")
      : (briefMood === "Surreal" ? "noir" : "ramayan");
  const briefCategoryTypes = briefType === "Brand campaign"
    ? ["Commercial"]
    : briefType === "AI film"
      ? ["AI film"]
      : ["Animation", "Motion"];
  const briefExamples = orderedShowreel.filter(project => briefCategoryTypes.includes(project.type));
  const recommendedProject = briefExamples.find(project => project.slug === recommendedSlug) ?? briefExamples[0] ?? null;
  const briefProject = briefExamples.find(project => project.slug === briefProjectSlug) ?? recommendedProject;
  const briefText = [
    "VCELEB — CREATIVE BRIEF STARTER",
    "Project: " + briefType,
    "Feeling: " + briefMood,
    "Deliverables: " + (briefDeliverables.join(", ") || "To be discussed"),
    "First thought: " + (briefIdea.trim() || "Still taking shape"),
    "Visual reference: " + (briefProject?.title || "To be selected"),
  ].join("\n");
  const briefMailto = "mailto:vceleb96@gmail.com?subject=" + encodeURIComponent("A project idea for Vceleb") + "&body=" + encodeURIComponent(briefText);
  const visibleProjects = useMemo(
    () => activeFilter === "Everything" ? orderedShowreel : orderedShowreel.filter(project => project.type === activeFilter),
    [activeFilter, orderedShowreel],
  );
  const heroProject = orderedShowreel.find(project => project.slug === heroProjectSlug) ?? orderedShowreel[0];
  const pickRandomHeroProject = useCallback(currentSlug => {
    const candidates = orderedShowreel.filter(project => project.slug !== currentSlug);
    return candidates[Math.floor(Math.random() * candidates.length)] ?? orderedShowreel[0];
  }, [orderedShowreel]);
  const surpriseMe = () => {
    const options = orderedShowreel.filter(project => project.slug !== selectedProject?.slug);
    if (options.length) setSelectedProject(options[Math.floor(Math.random() * options.length)]);
  };
  const chooseAdjacentProject = useCallback(offset => {
    if (!orderedShowreel.length || !selectedProject) return;
    const currentIndex = orderedShowreel.findIndex(project => project.slug === selectedProject.slug);
    const nextIndex = (currentIndex + offset + orderedShowreel.length) % orderedShowreel.length;
    setSelectedProject(orderedShowreel[nextIndex]);
  }, [orderedShowreel, selectedProject]);

  useEffect(() => {
    let active = true;
    api.get("/api/showreel/order").then(({ data }) => {
      if (!active) return;
      if (Array.isArray(data.order) && new Set(data.order).size === data.order.length && data.order.every(slug => SHOWREEL.some(project => project.slug === slug))) {
        setProjectOrder(data.order);
        setProjectTitles(data.titles && typeof data.titles === "object" && !Array.isArray(data.titles) ? data.titles : {});
        setProjectTypes(data.types && typeof data.types === "object" && !Array.isArray(data.types) ? data.types : {});
        setOrderStatus(data.order.length ? "Admin order is live" : "No videos are public");
      } else {
        setOrderStatus("Showing the default reel");
      }
    }).catch(() => { if (active) setOrderStatus("Showing the default reel"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!orderedShowreel.length) return;
    setHeroProjectSlug(current => orderedShowreel.some(project => project.slug === current)
      ? current
      : pickRandomHeroProject()?.slug ?? null);
  }, [orderedShowreel, pickRandomHeroProject]);

  useEffect(() => {
    if (orderedShowreel.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setHeroProjectSlug(current => pickRandomHeroProject(current)?.slug ?? current);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [orderedShowreel.length, pickRandomHeroProject]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = event => {
      if (event.key === "Escape") setSelectedProject(null);
      if (event.key === "ArrowRight") chooseAdjacentProject(1);
      if (event.key === "ArrowLeft") chooseAdjacentProject(-1);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [selectedProject, orderedShowreel, chooseAdjacentProject]);

  return (
    <main className="portfolio-shell">
      <header className="site-header">
        <a className="wordmark" href="#/" onClick={jumpTo("top")} aria-label="Vceleb home"><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(open => !open)}><span /><span /></button>
        <nav className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
          <a href="#/" onClick={jumpTo("work")}>Selected work</a>
          <a href="#/" onClick={jumpTo("about")}>About</a>
          <a href="#/" onClick={jumpTo("contact")} className="nav-contact">Let’s talk <Arrow diagonal /></a>
          <a href="#/admin/login" className="nav-admin">Admin panel <Arrow diagonal /></a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> INDEPENDENT AI ARTIST <span className="eyebrow-line" /></div>
          <h1>Worlds made<br />of <em>what if.</em></h1>
          <p className="hero-intro">I create images, motion, and stories with AI — turning stray ideas into places you can almost step into.</p>
          <div className="hero-actions"><a className="button button-dark" href="#/" onClick={jumpTo("work")}>Explore the work <Arrow /></a><button className="hero-surprise" type="button" onClick={surpriseMe}>Surprise me <span aria-hidden="true">✳</span></button><a className="hero-brief-link" href="#/" onClick={jumpTo("brief")}>Build a project brief <Arrow /></a><span className="hero-location">OPEN FOR COLLABORATIONS<br />WORKING EVERYWHERE</span></div>
        </div>
        <div className="hero-art-wrap" aria-label="Randomly rotating showreel preview">
          <button className="hero-art" type="button" onClick={() => setSelectedProject(heroProject)} aria-label={`Play the ${heroProject.title} film`}>
            <video key={heroProject.slug} className="hero-art-video" src={heroProject.video} poster={heroProject.poster} autoPlay muted playsInline loop preload="metadata" aria-hidden="true" />
            <span className="hero-art-overlay" />
            <span className="hero-art-label">NOW PLAYING<br />{heroProject.title.toUpperCase()} · {heroProject.type.toUpperCase()}</span><span className="hero-art-index">V—26</span>
            <span className="hero-art-play"><span aria-hidden="true">▶</span> OPEN THIS FILM</span>
          </button>
          <button className="hero-art-next" type="button" onClick={() => setHeroProjectSlug(pickRandomHeroProject(heroProject.slug)?.slug ?? heroProject.slug)}>NEXT FILM <Arrow diagonal /></button>
          <span className="hero-side-note">GENERATIVE IMAGE · STUDY NO. 01</span>
        </div>
        <a className="scroll-cue" href="#/" onClick={jumpTo("work")}><span className="scroll-line" /> SCROLL TO EXPLORE</a>
        <div className="hero-bottom-mark">CREATIVE TECHNOLOGY <span>✳</span> HUMAN CURIOSITY</div>
      </section>

      <section className="brief-section" id="brief">
        <div className="brief-topline"><span>01 / CHOOSE YOUR DIRECTION</span><span>A SMALL IDEA CAN OPEN A BIG WORLD</span></div>
        <div className="brief-intro"><div><p className="eyebrow eyebrow-muted">A COLLABORATION PLAYGROUND</p><h2>Bring me a feeling.<br /><em>We’ll find its form.</em></h2></div><p>Choose a direction, mix a few ingredients, and see a first creative brief take shape. It’s a conversation starter, not a commitment.</p></div>
        <div className="brief-builder">
          <div className="brief-controls">
            <div className="brief-question"><span className="brief-number">01</span><div><p className="brief-label">WHAT ARE WE MAKING?</p><div className="brief-choice-grid">{briefTypes.map(option => <button key={option} type="button" className={"brief-choice" + (briefType === option ? " is-selected" : "")} aria-pressed={briefType === option} onClick={() => { setBriefType(option); setBriefProjectSlug(null); }}>{option}<span>↗</span></button>)}</div></div></div>
            <div className="brief-question"><span className="brief-number">02</span><div><p className="brief-label">WHAT SHOULD IT FEEL LIKE?</p><div className="brief-chip-row">{briefMoods.map(option => <button key={option} type="button" className={"brief-chip" + (briefMood === option ? " is-selected" : "")} aria-pressed={briefMood === option} onClick={() => { setBriefMood(option); setBriefProjectSlug(null); }}>{option}</button>)}</div></div></div>
            <div className="brief-question"><span className="brief-number">03</span><div><p className="brief-label">WHAT DO YOU NEED?</p><div className="brief-chip-row">{deliverableOptions.map(option => <button key={option} type="button" className={"brief-chip" + (briefDeliverables.includes(option) ? " is-selected" : "")} aria-pressed={briefDeliverables.includes(option)} onClick={() => toggleDeliverable(option)}>{briefDeliverables.includes(option) ? "✓ " : "+ "}{option}</button>)}</div></div></div>
            <label className="brief-question brief-idea"><span className="brief-number">04</span><span><span className="brief-label">WHAT’S THE FIRST THOUGHT?</span><textarea value={briefIdea} onChange={event => setBriefIdea(event.target.value)} maxLength={240} placeholder="A memory, a mood, a strange little image…" rows={3} /><span className="brief-char-count">{briefIdea.length} / 240</span></span></label>
            <a className="brief-email-button" href={briefMailto}>Take it to email <Arrow diagonal /></a>
          </div>
          <div className={"brief-preview mood-" + briefMood.toLowerCase()}>
            <div className="brief-preview-head"><span>LIVE CREATIVE DIRECTION</span><span>{String(Math.max(briefExamples.findIndex(project => project.slug === briefProject?.slug) + 1, 1)).padStart(2, "0")} / {String(briefExamples.length).padStart(2, "0")}</span></div>
            {briefProject ? <button className="brief-feature" type="button" onClick={() => setSelectedProject(briefProject)} aria-label={"Open " + briefProject.title + " as a visual reference"}><img src={briefProject.poster} alt={briefProject.title + " visual reference"} /><span className="brief-feature-tag">A STARTING POINT <b>↗</b></span><strong>{briefProject.title}</strong></button> : <div className="brief-no-examples">No public clips in this direction yet.</div>}
            <div className="brief-example-heading"><span>{briefType === "Brand campaign" ? "COMMERCIALS" : briefType === "AI film" ? "AI FILM" : "ANIMATION + MOTION"}</span><span>{briefExamples.length} REFERENCES</span></div>
            {briefExamples.length > 0 && <div className="brief-example-track" role="group" aria-label="Choose a visual reference">{briefExamples.map(project => <button className={`brief-example-thumb${project.slug === briefProject?.slug ? " is-current" : ""}`} key={project.slug} type="button" aria-pressed={project.slug === briefProject?.slug} onClick={() => setBriefProjectSlug(project.slug)}><img src={project.poster} alt="" loading="lazy" /><span>{project.title}</span></button>)}</div>}
            <p className="brief-preview-meta">{briefType.toUpperCase()} <i>·</i> {briefMood.toUpperCase()}</p>
            <h3>{briefIdea.trim() || "A feeling, before a format."}</h3>
            <p className="brief-preview-deliverables">{briefDeliverables.length ? briefDeliverables.join("  /  ") : "Open to exploring the right format"}</p>
            <div className="brief-actions"><button type="button" onClick={copyBrief}>{briefCopied ? "Copied ✓" : "Copy this brief"}</button></div>
          </div>
        </div>
      </section>

      <section className="work-section section-pad" id="work">
        <div className="section-topline"><span>02 / SELECTED WORK</span><span>IMAGINED · DIRECTED · MADE WITH AI</span></div>
        <div className="work-heading-row"><div><p className="eyebrow eyebrow-muted">A FEW WORLDS I’VE BEEN BUILDING</p><h2>Made to make<br /><em>you feel.</em></h2></div><p className="work-description">Twenty-four short pieces, from story-led films and animation to product spots and motion studies. Open any frame to watch the full clip.</p></div>
        <div className="reel-control-row"><div className="filter-row" role="group" aria-label="Filter projects">
          {SHOWREEL_FILTERS.map(filter => <button key={filter} className={`filter-button${activeFilter === filter ? " filter-active" : ""}`} onClick={() => setActiveFilter(filter)} type="button" aria-pressed={activeFilter === filter}>{filter}<span>{String(filter === "Everything" ? orderedShowreel.length : orderedShowreel.filter(project => project.type === filter).length).padStart(2, "0")}</span></button>)}
        </div><span className={`reel-sync${orderStatus === "Admin order is live" ? " is-live" : ""}`} role="status"><i />{orderStatus}</span></div>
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
        <div className="manifesto-aside"><span>03 / THE PRACTICE</span><span className="manifesto-star">✳</span></div>
        <div className="manifesto-content"><p className="eyebrow">A HUMAN POINT OF VIEW, WITH NEW TOOLS</p><h2>AI can make<br />almost anything.<br /><em>Meaning is still made by us.</em></h2><p className="manifesto-copy">My process blends image models, motion tools, and a lot of deliberate editing. The technology is part of the palette; the story, taste, and decisions are what make the work mine.</p><a href="#/" onClick={jumpTo("contact")} className="text-link">A little more about the process <Arrow diagonal /></a></div>
        <div className="manifesto-side-art"><span>IDEA</span><i>✳</i><span>IMAGE</span><i>✳</i><span>FEELING</span></div>
      </section>

      <section className="process-strip" aria-label="Creative process"><div><span>01</span><b>Start with a feeling</b></div><span className="process-arrow">→</span><div><span>02</span><b>Build a world</b></div><span className="process-arrow">→</span><div><span>03</span><b>Shape every frame</b></div><span className="process-arrow">→</span><div><span>04</span><b>Make it mean something</b></div></section>



      <section className="contact-section" id="contact"><div className="contact-kicker">04 / HAVE A GOOD IDEA?</div><div className="contact-main"><h2>Let’s make<br /><em>something felt.</em></h2><a href="mailto:vceleb96@gmail.com" className="contact-circle" aria-label="Email Vceleb">SAY HELLO <Arrow diagonal /></a></div><div className="contact-bottom"><span>OPEN TO CREATIVE COLLABORATIONS</span><a href="mailto:vceleb96@gmail.com">vceleb96@gmail.com <Arrow diagonal /></a></div></section>

      <footer className="site-footer"><a className="wordmark footer-wordmark" href="#/" onClick={jumpTo("top")}><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a><span>INDEPENDENT AI ARTIST · © 2026</span><div className="footer-links"><a href="#/admin/login">Admin panel <Arrow diagonal /></a><a href="mailto:vceleb96@gmail.com">Contact <Arrow diagonal /></a></div></footer>

      {selectedProject && <div className="project-modal-backdrop" role="presentation" onClick={() => setSelectedProject(null)}><section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={event => event.stopPropagation()}><button className="modal-close" type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)}>×</button><video key={selectedProject.slug} className="modal-video" src={selectedProject.video} poster={selectedProject.poster} controls autoPlay playsInline /><div className="modal-detail"><div><p className="eyebrow eyebrow-muted">{selectedProject.type} · {selectedProject.year} · V / {selectedProject.id}</p><h2 id="modal-title">{selectedProject.title}</h2></div><p>{selectedProject.note}<br /><span className="modal-placeholder-note">Made with AI tools · original showreel clip</span></p></div><div className="modal-project-picker"><div className="modal-picker-heading"><span>MORE WORLDS</span><span>{String(orderedShowreel.findIndex(project => project.slug === selectedProject.slug) + 1).padStart(2, "0")} / {String(orderedShowreel.length).padStart(2, "0")} · USE ← → TO BROWSE</span></div><div className="modal-project-track" role="group" aria-label="Choose another project">{orderedShowreel.map(project => <button className={`modal-project-thumb${project.slug === selectedProject.slug ? " is-current" : ""}`} key={project.slug} type="button" aria-pressed={project.slug === selectedProject.slug} aria-label={`Play ${project.title}`} onClick={() => setSelectedProject(project)}><img src={project.poster} alt="" loading="lazy" /><span>{project.title}</span></button>)}</div></div></section></div>}
    </main>
  );
}
