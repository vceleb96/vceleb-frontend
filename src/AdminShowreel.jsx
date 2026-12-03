import { useEffect, useState } from "react";
import api from "./api";
import { SHOWREEL } from "./showreel";
import "./admin-showreel.css";

export default function AdminShowreel() {
  const [projects, setProjects] = useState(SHOWREEL);
  const [savedOrder, setSavedOrder] = useState(() => SHOWREEL.map(project => project.slug));
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/api/showreel/order")
      .then(({ data }) => {
        if (!active || !Array.isArray(data.order) || data.order.length !== SHOWREEL.length) return;
        const bySlug = new Map(SHOWREEL.map(project => [project.slug, project]));
        const ordered = data.order.map(slug => bySlug.get(slug));
        if (ordered.every(Boolean)) {
          setProjects(ordered);
          setSavedOrder(data.order);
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
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.put("/api/showreel/order", { order: projects.map(project => project.slug) });
      setSavedOrder(projects.map(project => project.slug));
      setMessage("New order saved. It’s now live on the portfolio.");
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
  const hasUnsavedChanges = projects.some((project, index) => project.slug !== savedOrder[index]);

  return (
    <main className="admin-showreel">
      <div className="admin-showreel-heading">
        <div>
          <p className="admin-showreel-kicker">PORTFOLIO SETTINGS / 01</p>
          <h1>Arrange the showreel</h1>
          <p>Drag a project into place, or use the arrows. Save to publish the new order for every visitor.</p>
          <a className="admin-showreel-preview" href="https://www.vceleb.in/" target="_blank" rel="noreferrer">Preview public portfolio ↗</a>
        </div>
        <button className={`admin-showreel-save${hasUnsavedChanges ? " has-changes" : ""}`} type="button" onClick={saveOrder} disabled={saving || loading || !hasUnsavedChanges}>
          {saving ? "Publishing…" : hasUnsavedChanges ? "Publish new order" : "Order is live ✓"}
        </button>
      </div>
      <p className={`admin-showreel-state${hasUnsavedChanges ? " is-dirty" : ""}`} role="status">{hasUnsavedChanges ? "UNPUBLISHED CHANGES · save to update the public site" : "PUBLIC SHOWREEL IS IN SYNC"}</p>
      {message && <p className="admin-showreel-notice" role="status">{message}</p>}
      {error && <p className="admin-showreel-error" role="alert">{error}</p>}
      {loading ? <p>Loading showreel…</p> : (
        <ol className="admin-showreel-list">
          {projects.map((project, index) => (
            <li key={project.slug} draggable onDragStart={() => setDraggedIndex(index)} onDragOver={event => event.preventDefault()} onDrop={() => onDrop(index)} onDragEnd={() => setDraggedIndex(null)} className={draggedIndex === index ? "is-dragged" : ""}>
              <span className="admin-showreel-grip" aria-hidden="true">⠿</span>
              <span className="admin-showreel-position">{String(index + 1).padStart(2, "0")}</span>
              <img src={project.poster} alt="" />
              <span className="admin-showreel-title">{project.title}<small>{project.type} · {project.year}</small></span>
              <span className="admin-showreel-controls">
                <button type="button" aria-label={"Move " + project.title + " up"} onClick={() => moveProject(index, index - 1)} disabled={index === 0}>↑</button>
                <button type="button" aria-label={"Move " + project.title + " down"} onClick={() => moveProject(index, index + 1)} disabled={index === projects.length - 1}>↓</button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
