"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getStatus(deadline) {
  if (!deadline) return null;
  const due = new Date(deadline);
  if (Number.isNaN(due.getTime())) return null;
  return due.getTime() < Date.now()
    ? { text: "Expired", className: "border-red-500/35 bg-red-500/15 text-red-200" }
    : { text: "Active", className: "border-emerald-500/35 bg-emerald-500/15 text-emerald-200" };
}

function outcomeMeta(outcome) {
  const normalized = String(outcome || "").trim().toLowerCase();

  if (normalized.includes("win") || normalized.includes("winner")) {
    return {
      label: "Winner",
      badge: "border-amber-400/35 bg-amber-500/15 text-amber-200",
      topBar: "bg-amber-500/85",
      leftBar: "before:bg-amber-500",
    };
  }

  if (normalized.includes("runner")) {
    return {
      label: "Runner-up",
      badge: "border-indigo-400/35 bg-indigo-500/15 text-indigo-200",
      topBar: "bg-violet-500/85",
      leftBar: "before:bg-violet-500",
    };
  }

  return {
    label: "Participant",
    badge: "border-slate-500/40 bg-slate-700/35 text-slate-200",
    topBar: "bg-slate-500/70",
    leftBar: "before:bg-slate-500",
  };
}

function docsProgress(comp) {
  const checks = [
    Boolean(String(comp.problemStatement || "").trim()),
    Boolean(String(comp.solution || "").trim()),
    Boolean(String(comp.learning || "").trim()),
  ];
  const count = checks.filter(Boolean).length;
  return Math.round((count / checks.length) * 100);
}

function toDisplayText(value, fallback) {
  const normalized = String(value || "").trim();
  return normalized || fallback;
}

function previewText(text, maxChars = 160) {
  if (text.length <= maxChars) return text;

  const slice = text.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(" ");
  const safeSlice = lastSpace > 80 ? slice.slice(0, lastSpace) : slice;
  return `${safeSlice.trim()}...`;
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071428]";

export default function CompetitionCard({ comp, onDeleted, onUpdated }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingImportant, setIsTogglingImportant] = useState(false);
  const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);

  const tone = useMemo(() => outcomeMeta(comp.outcome), [comp.outcome]);
  const status = useMemo(() => getStatus(comp.deadline), [comp.deadline]);
  const progress = useMemo(() => docsProgress(comp), [comp.learning, comp.problemStatement, comp.solution]);
  const problemText = useMemo(
    () => toDisplayText(comp.problemStatement, "No problem statement added yet."),
    [comp.problemStatement]
  );
  const solutionText = useMemo(
    () => toDisplayText(comp.solution, "No solution summary added yet."),
    [comp.solution]
  );
  const learningText = useMemo(
    () => String(comp.learning || "").trim(),
    [comp.learning]
  );
  const detailsExpandable =
    problemText.length > 160 || solutionText.length > 160 || learningText.length > 140;

  const handleDelete = async () => {
    if (isDeleting) return;
    const confirmDelete = confirm("Delete this competition?");
    if (!confirmDelete) return;

    try {
      setIsDeleting(true);
      const res = await fetch(`/api/competitions/${comp._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data?.success) {
        toastError(data?.message || "Delete failed");
        return;
      }
      toastSuccess("Deleted successfully!");
      if (onDeleted) onDeleted(comp._id);
    } catch {
      toastError("Error deleting competition");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleImportant = async () => {
    if (isTogglingImportant) return;

    try {
      setIsTogglingImportant(true);
      const res = await fetch(`/api/competitions/${comp._id}`, { method: "PATCH" });
      const data = await res.json();
      if (!data?.success) {
        toastError(data?.message || "Unable to update");
        return;
      }
      if (onUpdated) onUpdated(data.data || { ...comp, important: !comp.important });
    } catch {
      toastError("Error updating important state");
    } finally {
      setIsTogglingImportant(false);
    }
  };

  const handleView = () => {
    const target = comp.certificateUrl;
    if (!target) {
      toastError("No certificate link available yet. Add it in Edit.");
      return;
    }
    window.open(target, "_blank", "noopener,noreferrer");
  };

  return (
    <article className={`dashboard-lift group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-linear-to-b from-[#1a2136]/90 to-[#151c2f]/90 p-4 shadow-lg shadow-black/20 transition hover:border-cyan-500/55 before:absolute before:inset-y-0 before:left-0 before:w-1 ${tone.leftBar}`}>
      <div className={`absolute inset-x-0 top-0 h-1 ${tone.topBar}`} aria-hidden="true" />

      <div className="flex items-start justify-between gap-3">
        <h2 className={`${headingFont.className} text-lg font-semibold text-white sm:text-2xl`}>
          {comp.title || "Untitled"}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleImportant}
            disabled={isTogglingImportant}
            aria-label={comp.important ? "Unmark important" : "Mark important"}
            className={`${focusRing} rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-sm font-semibold text-amber-200 opacity-0 transition group-hover:opacity-100 hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {comp.important ? "★" : "☆"}
          </button>

          {status ? (
            <span className={`${bodyFont.className} rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}>
              {status.text}
            </span>
          ) : null}

          <span className={`${bodyFont.className} rounded-full border px-3 py-1 text-xs font-semibold ${tone.badge}`}>
            {tone.label}
          </span>
        </div>
      </div>

      <div className={`${bodyFont.className} mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-400 sm:gap-x-3 sm:text-sm`}>
        <span className="inline-flex items-center gap-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          {comp.organizer || "No organizer"}
        </span>

        <span className="inline-flex items-center gap-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          {comp.role || "Participant"}{comp.teamSize ? ` · Team of ${comp.teamSize}` : ""}
        </span>

        <span className="inline-flex items-center gap-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M8 3.5v3" />
            <path d="M16 3.5v3" />
            <path d="M3.5 9.5h17" />
          </svg>
          {formatDate(comp.deadline)}
        </span>

        {(comp.githubUrl || comp.demoUrl) ? (
          <>
            <span className="text-slate-600">·</span>
            {comp.githubUrl ? (
              <a
                href={comp.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${focusRing} text-cyan-300 transition hover:text-cyan-200`}
                aria-label="Open GitHub link"
              >
                GitHub
              </a>
            ) : null}
            {comp.githubUrl && comp.demoUrl ? <span className="text-slate-600">/</span> : null}
            {comp.demoUrl ? (
              <a
                href={comp.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${focusRing} text-cyan-300 transition hover:text-cyan-200`}
                aria-label="Open demo link"
              >
                Demo
              </a>
            ) : null}
          </>
        ) : null}

      </div>

      <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2.5">
        {detailsExpandable ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsDetailsExpanded((prev) => !prev)}
              className={`${bodyFont.className} ${focusRing} inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/12 px-2.5 py-1 text-[0.68rem] font-semibold text-cyan-200 transition hover:bg-cyan-500/20`}
            >
              {isDetailsExpanded ? "Collapse details" : "Expand details"}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-3.5 w-3.5 transition-transform ${isDetailsExpanded ? "rotate-180" : "rotate-0"}`}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>
        ) : null}

        <div className="rounded-lg border border-slate-700/60 bg-[#0c152c]/60 px-3 py-2">
          <p className={`${bodyFont.className} text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-300`}>Problem</p>
          <p className={`${bodyFont.className} mt-1 text-xs text-slate-300 sm:text-sm`}>
            {isDetailsExpanded ? problemText : previewText(problemText, 160)}
          </p>
        </div>

        <div className="rounded-lg border border-slate-700/60 bg-[#0c152c]/60 px-3 py-2">
          <p className={`${bodyFont.className} text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-300`}>Solution</p>
          <p className={`${bodyFont.className} mt-1 text-xs text-slate-300 sm:text-sm`}>
            {isDetailsExpanded ? solutionText : previewText(solutionText, 160)}
          </p>
        </div>
      </div>

      {learningText ? (
        <div className="mt-2.5">
          <div className={`${bodyFont.className} flex w-full items-start gap-1.5 rounded-lg border border-teal-500/35 bg-teal-500/15 px-3 py-2 text-xs font-medium text-teal-200`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
              <path d="M12 3v14" />
              <path d="M7 8h10" />
              <path d="M8.5 17h7" />
              <path d="M9.5 21h5" />
            </svg>
            <span className="min-w-0 wrap-break-word">
              Learn: {isDetailsExpanded ? learningText : previewText(learningText, 140)}
            </span>
          </div>
        </div>
      ) : null}

      <div className="mt-2.5">
        <div className={`${bodyFont.className} mb-1 flex items-center justify-between text-xs text-slate-400`}>
          <p>Documentation</p>
          <p>{progress}%</p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-cyan-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {Array.isArray(comp.techStack) && comp.techStack.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {comp.techStack.slice(0, 5).map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              className={`${bodyFont.className} rounded-md border border-slate-700 bg-[#071423] px-2 py-1 text-xs text-slate-300`}
            >
              {tech}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-2.5 flex flex-wrap justify-end gap-2.5 border-t border-slate-800 pt-2.5">
        <button
          onClick={handleView}
          className={`${bodyFont.className} ${focusRing} rounded-lg border border-slate-700 bg-slate-700/50 px-3 py-1 text-xs font-semibold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-700/80 sm:px-4 sm:py-1.5 sm:text-sm`}
        >
          Certificate
        </button>

        <button
          onClick={() => router.push(`/dashboard/edit/${comp._id}`)}
          className={`${bodyFont.className} ${focusRing} rounded-lg border border-indigo-500/40 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200 transition duration-200 hover:-translate-y-0.5 hover:bg-indigo-500/30 sm:px-4 sm:py-1.5 sm:text-sm`}
        >
          Edit
        </button>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className={`${bodyFont.className} ${focusRing} rounded-lg border border-red-500/50 bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300 transition duration-200 hover:-translate-y-0.5 hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:py-1.5 sm:text-sm`}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}
