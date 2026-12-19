import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SHOWREEL, SHOWREEL_FILTERS } from "./showreel";
import "./portfolio.css";
import api from "./api";

const PUBLIC_SHOWREEL = SHOWREEL.filter(project => Boolean(project.youtubeId || project.driveId));
const PUBLIC_FILTERS = SHOWREEL_FILTERS.filter(filter => filter === "Everything" || PUBLIC_SHOWREEL.some(project => project.type === filter));

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "→"}</span>;
}

function ShowreelPlayer({ project, hero = false }) {
  if (project.driveId) {
    const src = `https://drive.google.com/file/d/${encodeURIComponent(project.driveId)}/preview?autoplay=1`;
    return <iframe key={project.slug} className={hero ? "hero-art-video hero-art-iframe" : "modal-video modal-video-iframe"} src={src} title={project.title + " film"} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
  }

  if (!project.youtubeId) {
    return <video key={project.slug} className={hero ? "hero-art-video" : "modal-video"} src={project.video} poster={project.poster} controls={!hero} autoPlay muted={hero} playsInline loop={hero} preload={hero ? "metadata" : "auto"} />;
  }

  const parameters = new URLSearchParams({ autoplay: "1", controls: hero ? "0" : "1", mute: hero ? "1" : "0", playsinline: "1", rel: "0" });
  if (hero) {
    parameters.set("loop", "1");
    parameters.set("playlist", project.youtubeId);
  }

  return <iframe key={project.slug} className={hero ? "hero-art-video hero-art-iframe" : "modal-video modal-video-iframe"} src={"https://www.youtube-nocookie.com/embed/" + encodeURIComponent(project.youtubeId) + "?" + parameters.toString()} title={project.title + " film"} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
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
  const [projectOrder, setProjectOrder] = useState(() => PUBLIC_SHOWREEL.map(project => project.slug));
  const [projectTitles, setProjectTitles] = useState({});
  const [projectTypes, setProjectTypes] = useState({});
  const [orderStatus, setOrderStatus] = useState("Checking live order");
  const [activeFilter, setActiveFilter] = useState("Everything");
  const [selectedProject, setSelectedProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [briefType, setBriefType] = useState("AI film");
  const [briefMood, setBriefMood] = useState("Cinematic");
  const [briefIdea, setBriefIdea] = useState("");
  const [briefProjectSlug, setBriefProjectSlug] = useState(null);
  const [briefCopied, setBriefCopied] = useState(false);
  const [heroProjectSlug, setHeroProjectSlug] = useState(() => {
    return PUBLIC_SHOWREEL[Math.floor(Math.random() * PUBLIC_SHOWREEL.length)]?.slug ?? null;
  });
  const heroPlayerRef = useRef(null);
  const [heroPlayerVisible, setHeroPlayerVisible] = useState(false);
  const [modalCategoryTypes, setModalCategoryTypes] = useState(null);
  const briefTypes = ["AI film", "Brand campaign", "Visual world"];
  const briefMoods = ["Cinematic", "Surreal", "Playful", "Human"];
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
    return PUBLIC_SHOWREEL
      .filter(project => orderIndex.has(project.slug))
      .map(project => ({
        ...project,
        title: projectTitles[project.slug] || project.title,
        type: projectTypes[project.slug] || project.type,
      }))
      .sort((a, b) => orderIndex.get(a.slug) - orderIndex.get(b.slug));
  }, [projectOrder, projectTitles, projectTypes]);
  const recommendedSlug = briefType === "Brand campaign"
    ? "tvc-ethnic"
    : briefType === "Visual world"
      ? "2d-cartoon"
      : "ramayan";
  const briefCategoryTypes = briefType === "Brand campaign"
    ? ["Commercial"]
    : briefType === "AI film"
      ? ["AI film"]
      : ["Animation", "Motion"];
  const briefExamples = orderedShowreel.filter(project => briefCategoryTypes.includes(project.type));
  const recommendedProject = briefExamples.find(project => project.slug === recommendedSlug) ?? briefExamples[0] ?? null;
  const briefProject = briefExamples.find(project => project.slug === briefProjectSlug) ?? recommendedProject;
  const modalProjects = useMemo(
    () => modalCategoryTypes ? orderedShowreel.filter(project => modalCategoryTypes.includes(project.type)) : orderedShowreel,
    [modalCategoryTypes, orderedShowreel],
  );
  const openProject = (project, categoryTypes = null) => {
    setModalCategoryTypes(categoryTypes);
    setSelectedProject(project);
  };
  const closeProject = () => {
    setSelectedProject(null);
    setModalCategoryTypes(null);
  };
  const changeBriefReference = offset => {
    if (!briefExamples.length) return;
    const currentIndex = Math.max(briefExamples.findIndex(project => project.slug === briefProject?.slug), 0);
    const nextIndex = (currentIndex + offset + briefExamples.length) % briefExamples.length;
    setBriefProjectSlug(briefExamples[nextIndex].slug);
  };
  const briefText = [
    "VCELEB — CREATIVE BRIEF STARTER",
    "Project: " + briefType,
    "Feeling: " + briefMood,
    "First thought: " + (briefIdea.trim() || "Still taking shape"),
    "Visual reference: " + (briefProject?.title || "To be selected"),
  ].join("\n");
  const briefMailto = "mailto:vceleb96@gmail.com?subject=" + encodeURIComponent("A project idea for Vceleb") + "&body=" + encodeURIComponent(briefText);
  const visibleProjects = useMemo(
    () => activeFilter === "Everything" ? orderedShowreel : orderedShowreel.filter(project => project.type === activeFilter),
    [activeFilter, orderedShowreel],
  );
  const heroPool = useMemo(() => {
    return orderedShowreel.filter(project => project.youtubeId || project.driveId);
  }, [orderedShowreel]);
  const heroProject = heroPool.find(project => project.slug === heroProjectSlug) ?? heroPool[0];
  const pickRandomHeroProject = useCallback(currentSlug => {
    const candidates = heroPool.filter(project => project.slug !== currentSlug);
    return candidates[Math.floor(Math.random() * candidates.length)] ?? heroPool[0];
  }, [heroPool]);
  const surpriseMe = () => {
    const options = orderedShowreel.filter(project => project.slug !== selectedProject?.slug);
    if (options.length) openProject(options[Math.floor(Math.random() * options.length)]);
  };
  const chooseAdjacentProject = useCallback(offset => {
    if (!modalProjects.length || !selectedProject) return;
    const currentIndex = modalProjects.findIndex(project => project.slug === selectedProject.slug);
    const nextIndex = (Math.max(currentIndex, 0) + offset + modalProjects.length) % modalProjects.length;
    setSelectedProject(modalProjects[nextIndex]);
  }, [modalProjects, selectedProject]);

  useEffect(() => {
    let active = true;
    api.get("/api/showreel/order").then(({ data }) => {
      if (!active) return;
      if (Array.isArray(data.order) && new Set(data.order).size === data.order.length && data.order.every(slug => SHOWREEL.some(project => project.slug === slug))) {
        const publicSlugs = new Set(PUBLIC_SHOWREEL.map(project => project.slug));
        const publicOrder = data.order.filter(slug => publicSlugs.has(slug));
        const missingPublicSlugs = PUBLIC_SHOWREEL.map(project => project.slug).filter(slug => !publicOrder.includes(slug));
        setProjectOrder([...publicOrder, ...missingPublicSlugs]);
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
    const element = heroPlayerRef.current;
    if (!element || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setHeroPlayerVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5);
    }, { threshold: [0, 0.5, 1] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (orderedShowreel.length < 2 || !heroPlayerVisible || selectedProject) return undefined;
    const timer = window.setInterval(() => {
      setHeroProjectSlug(current => pickRandomHeroProject(current)?.slug ?? current);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [orderedShowreel.length, pickRandomHeroProject, heroPlayerVisible, selectedProject]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = event => {
      if (event.key === "Escape") closeProject();
      if (event.key === "ArrowRight") chooseAdjacentProject(1);
      if (event.key === "ArrowLeft") chooseAdjacentProject(-1);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [selectedProject, modalProjects, chooseAdjacentProject]);

  return (
    <main className="portfolio-shell">
      <header className="site-header">
        <a className="wordmark" href="#/" onClick={jumpTo("top")} aria-label="Vceleb home"><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(open => !open)}><span /><span /></button>
        <nav className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
          <a href="#/" onClick={jumpTo("work")}>Selected work</a>
          <a href="#/" onClick={jumpTo("previous-projects")}>Previous projects</a>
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
          <div className="hero-art hero-video-frame" ref={heroPlayerRef}>
            {heroProject.youtubeId && (!heroPlayerVisible || selectedProject)
              ? <img className="hero-art-video hero-art-poster" src={heroProject.poster} alt="" />
              : <ShowreelPlayer project={heroProject} hero />}
          </div>
          <div className="hero-video-caption">
            <span className="hero-art-label">NOW PLAYING<br />{heroProject.title.toUpperCase()} · {heroProject.type.toUpperCase()}</span>
            <button className="hero-art-play" type="button" onClick={() => openProject(heroProject)}>OPEN THIS FILM <Arrow diagonal /></button>
          </div>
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
            <div className="brief-question"><span className="brief-number">02</span><div><p className="brief-label">WHAT SHOULD IT FEEL LIKE?</p><div className="brief-chip-row">{briefMoods.map(option => <button key={option} type="button" className={"brief-chip" + (briefMood === option ? " is-selected" : "")} aria-pressed={briefMood === option} onClick={() => setBriefMood(option)}>{option}</button>)}</div></div></div>
            <label className="brief-question brief-idea"><span className="brief-number">03</span><span><span className="brief-label">WHAT’S THE FIRST THOUGHT?</span><textarea value={briefIdea} onChange={event => setBriefIdea(event.target.value)} maxLength={1000} placeholder="A memory, a mood, a strange little image…" rows={5} /><span className="brief-char-count">{briefIdea.length} / 1000</span></span></label>
            <a className="brief-email-button" href={briefMailto}>Take it to email <Arrow diagonal /></a>
          </div>
          <div className={"brief-preview mood-" + briefMood.toLowerCase()}>
            <div className="brief-preview-head"><span>LIVE CREATIVE DIRECTION</span></div>
            {briefProject ? <button className="brief-feature" type="button" onClick={() => openProject(briefProject, briefCategoryTypes)} aria-label="Open the selected visual reference"><img src={briefProject.poster} alt="Selected visual reference" /><span className="brief-feature-tag">A STARTING POINT <b>↗</b></span></button> : <div className="brief-no-examples">No public clips in this direction yet.</div>}
            {briefExamples.length > 1 && <div className="brief-reference-toolbar" role="group" aria-label="Browse visual references"><button type="button" aria-label="Previous film" onClick={() => changeBriefReference(-1)}>←</button><button type="button" aria-label="Next film" onClick={() => changeBriefReference(1)}>→</button></div>}
            <h3>{briefIdea.trim() || "A feeling, before a format."}</h3>
            <div className="brief-actions"><button type="button" onClick={copyBrief}>{briefCopied ? "Copied ✓" : "Copy this brief"}</button></div>
          </div>
        </div>
      </section>

      <section className="work-section section-pad" id="work">
        <div className="section-topline"><span>02 / SELECTED WORK</span><span>IMAGINED · DIRECTED · MADE WITH AI</span></div>
        <div className="work-heading-row"><div><p className="eyebrow eyebrow-muted">A FEW WORLDS I’VE BEEN BUILDING</p><h2>Made to make<br /><em>you feel.</em></h2></div><p className="work-description">Explore AI films, commercial work, animation, and motion. Open any frame to watch the full piece.</p></div>
        <div className="reel-control-row"><div className="filter-row" role="group" aria-label="Filter projects">
          {PUBLIC_FILTERS.map(filter => <button key={filter} className={`filter-button${activeFilter === filter ? " filter-active" : ""}`} onClick={() => setActiveFilter(filter)} type="button" aria-pressed={activeFilter === filter}>{filter}</button>)}
        </div><span className={`reel-sync${orderStatus === "Admin order is live" ? " is-live" : ""}`} role="status"><i />{orderStatus}</span></div>
        <div className="project-grid">
          {visibleProjects.map(project => <button className="project-card" key={project.id} type="button" onClick={() => openProject(project)} aria-label={`Play ${project.title}`}>
            <Artwork project={project} compact />
            <span className="project-meta"><span>{project.type} <b>·</b> {project.year}</span><Arrow diagonal /></span>
            <span className="project-title">{project.title}</span>
          </button>)}
        </div>
        <div className="work-footnote"><span>MORE EXPERIMENTS ARE ALWAYS IN PROGRESS</span><span>SCROLL, FILTER, OPEN A WORLD ↗</span></div>
      </section>

      <section className="previous-projects section-pad" id="previous-projects">
        <div className="section-topline"><span>03 / PREVIOUS PROJECTS</span><span>MORE WORK, OUT IN THE WORLD</span></div>
        <div className="previous-projects-intro"><h2>Beyond the<br /><em>showreel.</em></h2><p>A few projects hosted on YouTube and Higgsfield.</p></div>
        <div className="previous-project-grid">
          <article className="previous-project-card">
            <div className="previous-project-frame"><iframe src="https://www.youtube-nocookie.com/embed/7WKshs_tfxY" title="Previous project on YouTube" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
            <a className="previous-project-link" href="https://youtu.be/7WKshs_tfxY?si=dKipwwxDrZNdPHNt" target="_blank" rel="noreferrer">Open on YouTube <Arrow diagonal /></a>
          </article>
          <article className="previous-project-card">
            <div className="previous-project-frame"><iframe src="https://www.youtube-nocookie.com/embed/4xxCMK0gE40?list=PLN1o3DUirbX0&amp;index=2" title="Previous project on YouTube playlist" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
            <a className="previous-project-link" href="https://www.youtube.com/watch?v=4xxCMK0gE40&amp;list=PLN1o3DUirbX0&amp;index=2" target="_blank" rel="noreferrer">Open on YouTube <Arrow diagonal /></a>
          </article>
          <article className="previous-project-card">
            <a className="higgsfield-project-card" href="https://higgsfield.ai/@shripalmorakhia/projects/mukti-the-liberation" target="_blank" rel="noreferrer" aria-label="View Mukti — The Liberation on Higgsfield">
              <span className="higgsfield-card-kicker">HIGGSFIELD PROJECT</span><span className="higgsfield-card-orbit" aria-hidden="true" /><span className="higgsfield-card-title">Mukti<br /><em>The Liberation</em></span><span className="higgsfield-card-action">VIEW PROJECT <Arrow diagonal /></span>
            </a>
            <a className="previous-project-link" href="https://higgsfield.ai/@shripalmorakhia/projects/mukti-the-liberation" target="_blank" rel="noreferrer">Open on Higgsfield <Arrow diagonal /></a>
          </article>
        </div>
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-aside"><span>04 / THE PRACTICE</span><span className="manifesto-star">✳</span></div>
        <div className="manifesto-content"><p className="eyebrow">A HUMAN POINT OF VIEW, WITH NEW TOOLS</p><h2>AI can make<br />almost anything.<br /><em>Meaning is still made by us.</em></h2><p className="manifesto-copy">My process blends image models, motion tools, and a lot of deliberate editing. The technology is part of the palette; the story, taste, and decisions are what make the work mine.</p><a href="#/" onClick={jumpTo("contact")} className="text-link">A little more about the process <Arrow diagonal /></a></div>
        <div className="manifesto-side-art"><span>IDEA</span><i>✳</i><span>IMAGE</span><i>✳</i><span>FEELING</span></div>
      </section>

      <section className="process-strip" aria-label="Creative process"><div><span>01</span><b>Start with a feeling</b></div><span className="process-arrow">→</span><div><span>02</span><b>Build a world</b></div><span className="process-arrow">→</span><div><span>03</span><b>Shape every frame</b></div><span className="process-arrow">→</span><div><span>04</span><b>Make it mean something</b></div></section>



      <section className="contact-section" id="contact"><div className="contact-kicker">05 / HAVE A GOOD IDEA?</div><div className="contact-main"><h2>Let’s make<br /><em>something felt.</em></h2><a href="mailto:vceleb96@gmail.com" className="contact-circle" aria-label="Email Vceleb">SAY HELLO <Arrow diagonal /></a></div><div className="contact-bottom"><span>OPEN TO CREATIVE COLLABORATIONS</span><a href="mailto:vceleb96@gmail.com">vceleb96@gmail.com <Arrow diagonal /></a></div></section>

      <footer className="site-footer"><a className="wordmark footer-wordmark" href="#/" onClick={jumpTo("top")}><span className="wordmark-mark">V</span><span>VCELEB<span className="wordmark-dot">.</span></span></a><span>INDEPENDENT AI ARTIST · © 2026</span><div className="footer-links"><a href="#/admin/login">Admin panel <Arrow diagonal /></a><a href="mailto:vceleb96@gmail.com">Contact <Arrow diagonal /></a></div></footer>

      {selectedProject && <div className="project-modal-backdrop" role="presentation" onClick={closeProject}><section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={event => event.stopPropagation()}><button className="modal-close" type="button" aria-label="Close project details" onClick={closeProject}>×</button><ShowreelPlayer project={selectedProject} /><div className="modal-detail"><div><p className="eyebrow eyebrow-muted">{selectedProject.type} · {selectedProject.year} · V / {selectedProject.id}</p><h2 id="modal-title">{selectedProject.title}</h2></div><p>{selectedProject.note}<br /><span className="modal-placeholder-note">Made with AI tools · original showreel clip</span></p></div><div className="modal-project-picker"><div className="modal-picker-heading"><span>MORE WORLDS</span><span>USE ← → TO BROWSE</span></div><div className="modal-project-track" role="group" aria-label="Choose another project">{modalProjects.map(project => <button className={`modal-project-thumb${project.slug === selectedProject.slug ? " is-current" : ""}`} key={project.slug} type="button" aria-pressed={project.slug === selectedProject.slug} aria-label={`Play ${project.title}`} onClick={() => setSelectedProject(project)}><img src={project.poster} alt="" loading="lazy" /><span>{project.title}</span></button>)}</div></div></section></div>}
    </main>
  );
}
