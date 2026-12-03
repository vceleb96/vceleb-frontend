import { useEffect, useState } from "react";
import api from "./api";
import { SHOWREEL } from "./showreel";
import "./admin-showreel.css";

export default function AdminShowreel() {
  const [projects, setProjects] = useState(SHOWREEL);
  const [savedOrder, setSavedOrder] = useState(() => SHOWREEL.map(project => project.slug));
  const [hiddenSlugs, setHiddenSlugs] = useState([]);
  const [savedHiddenSlugs, setSavedHiddenSlugs] = useState([]);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/api/showreel/admin/order")
      .then(({ data }) => {
        if (!active || !Array.isArray(data.order) || data.order.length !== SHOWREEL.length) return;
        const bySlug = new Map(SHOWREEL.map(project => [project.slug, project]));
        const ordered = data.order.map(slug => bySlug.get(slug));
        const hidden = Array.isArray(data.hiddenSlugs) ? data.hiddenSlugs.filter(slug => bySlug.has(slug)) : [];
        if (ordered.every(Boolean) && new Set(hidden).size === hidden.length && hidden.length < SHOWREEL.length) {
          setProjects(ordered);
          setSavedOrder(data.order);
          setHiddenSlugs(hidden);
          setSavedHiddenSlugs(hidden);
        }
      })
      .catch(() => {
        if (active) setError("Could not load the saved order. Try signing in again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const moveProject = (from, to) => {
    if (to < 0 || to >= projects.length) return;
    setProjects(current => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setMessage("");
    setError("");
  };

  const saveOrder = async () => {
    if (hiddenSlugs.length >= projects.length) {
      setError("Keep at least one video visible on the public portfolio.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.put("/api/showreel/order", { order: projects.map(project => project.slug), hiddenSlugs });
      setSavedOrder(projects.map(project => project.slug));
      setSavedHiddenSlugs(hiddenSlugs);
      setMessage("Showreel settings saved. The order and visibility are live on the portfolio.");
    } catch (saveError) {
      setError(saveError.response?.data?.message || "Could not save. Sign in again and retry.");
    } finally {
      setSaving(false);
    }
  };

  const onDrop = targetIndex => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    moveProject(draggedIndex, targetIndex);
    setDraggedIndex(null);
  };
  const toggleVisibility = slug => {
    setHiddenSlugs(current => current.includes(slug) ? current.filter(item => item !== slug) : [...current, slug]);
    setMessage("");
    setError("");
  };
  const hasOrderChanges = projects.some((project, index) => project.slug !== savedOrder[index]);
  const hasVisibilityChanges = hiddenSlugs.length !== savedHiddenSlugs.length || hiddenSlugs.some(slug => !savedHiddenSlugs.includes(slug));
  const hasUnsavedChanges = hasOrderChanges || hasVisibilityChanges;
  const hiddenSet = new Set(hiddenSlugs);
  const visibleCount = projects.length - hiddenSlugs.length;

  return (
    <main className="admin-showreel">
      <div className="admin-showreel-heading">
        <div>
          <p className="admin-showreel-kicker">PORTFOLIO SETTINGS / 01</p>
          <h1>Arrange the showreel</h1>
          <p>Drag a project into place, or use the arrows. Hide any video you don’t want visitors to see, then publish the changes.</p>
          <a className="admin-showreel-preview" href="https://www.vceleb.in/" target="_blank" rel="noreferrer">Preview public portfolio ↗</a>
          <p className="admin-showreel-count">{visibleCount} visible <span>·</span> {hiddenSlugs.length} hidden <span>·</span> {projects.length} total</p>
        </div>
        <button className={`admin-showreel-save${hasUnsavedChanges ? " has-changes" : ""}`} type="button" onClick={saveOrder} disabled={saving || loading || !hasUnsavedChanges}>
          {saving ? "Publishing…" : hasUnsavedChanges ? "Publish new order" : "Order is live ✓"}
        </button>
      </div>
      <p className={`admin-showreel-state${hasUnsavedChanges ? " is-dirty" : ""}`} role="status">{hasUnsavedChanges ? "UNPUBLISHED CHANGES · publish to update the public site" : "PUBLIC SHOWREEL AND VIDEO VISIBILITY ARE IN SYNC"}</p>
      {message && <p className="admin-showreel-notice" role="status">{message}</p>}
      {error && <p className="admin-showreel-error" role="alert">{error}</p>}
      {loading ? <p>Loading showreel…</p> : (
        <ol className="admin-showreel-list">
          {projects.map((project, index) => (
            <li key={project.slug} draggable onDragStart={() => setDraggedIndex(index)} onDragOver={event => event.preventDefault()} onDrop={() => onDrop(index)} onDragEnd={() => setDraggedIndex(null)} className={`${draggedIndex === index ? "is-dragged" : ""}${hiddenSet.has(project.slug) ? " is-hidden" : ""}`}>
              <span className="admin-showreel-grip" aria-hidden="true">⠿</span>
              <span className="admin-showreel-position">{String(index + 1).padStart(2, "0")}</span>
              <img src={project.poster} alt="" />
              <span className="admin-showreel-title">{project.title}<small>{project.type} · {project.year}</small>{hiddenSet.has(project.slug) && <small className="admin-showreel-hidden-label">HIDDEN FROM PUBLIC SITE</small>}</span>
              <span className="admin-showreel-controls">
                <button type="button" aria-label={"Move " + project.title + " up"} onClick={() => moveProject(index, index - 1)} disabled={index === 0}>↑</button>
                <button type="button" aria-label={"Move " + project.title + " down"} onClick={() => moveProject(index, index + 1)} disabled={index === projects.length - 1}>↓</button>
                <button className={hiddenSet.has(project.slug) ? "visibility-toggle is-hidden" : "visibility-toggle"} type="button" aria-label={(hiddenSet.has(project.slug) ? "Show " : "Hide ") + project.title + (hiddenSet.has(project.slug) ? " on public site" : " from public site")} aria-pressed={!hiddenSet.has(project.slug)} onClick={() => toggleVisibility(project.slug)}>{hiddenSet.has(project.slug) ? "Show" : "Hide"}</button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
