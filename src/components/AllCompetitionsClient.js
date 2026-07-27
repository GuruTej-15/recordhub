"use client";

import { useEffect, useRef, useState } from "react";
import CompetitionCard from "@/components/CompetitionCard";
import { bodyFont, headingFont } from "@/lib/typography";

function classifyOutcome(outcome) {
  if (!outcome) return "participant";

  const normalized = String(outcome).trim().toLowerCase();

  if (normalized.includes("win") || normalized.includes("winner")) return "win";
  if (normalized.includes("runner")) return "runner";

  return "participant";
}

function getDeadlineStatus(deadline) {
  if (!deadline) return "none";

  const now = Date.now();
  const due = new Date(deadline).getTime();

  if (Number.isNaN(due)) return "none";
  if (due < now) return "overdue";

  return "upcoming";
}

export default function AllCompetitionsClient() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("all");
  const [deadlineFilter, setDeadlineFilter] = useState("all");
  const [importanceFilter, setImportanceFilter] = useState("all");
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/competitions", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await res.json();

        if (result.success) {
          setData(result.data || []);
        } else {
          setError(result.message || "Unable to load competitions.");
        }
      } catch {
        setError("Unable to load competitions right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = data
    .filter((comp) => (comp.title || "").toLowerCase().includes(search.toLowerCase()))
    .filter((comp) => {
      if (outcomeFilter === "all") return true;
      return classifyOutcome(comp.outcome) === outcomeFilter;
    })
    .filter((comp) => {
      if (deadlineFilter === "all") return true;
      return getDeadlineStatus(comp.deadline) === deadlineFilter;
    })
    .filter((comp) => {
      if (importanceFilter === "all") return true;
      return importanceFilter === "important" ? Boolean(comp.important) : !comp.important;
    })
    .sort((a, b) => {
      const importantDiff = Number(Boolean(b.important)) - Number(Boolean(a.important));
      if (importantDiff !== 0) return importantDiff;

      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    });

  const handleDeleted = (deletedId) => {
    setData((prev) => prev.filter((item) => item._id !== deletedId));
  };

  const handleUpdated = (updatedCompetition) => {
    if (!updatedCompetition?._id) return;

    setData((prev) =>
      prev.map((item) => {
        if (item._id !== updatedCompetition._id) return item;
        return { ...item, ...updatedCompetition };
      })
    );
  };

  return (
    <section className="rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${headingFont.className} text-2xl font-bold text-white`}>View Your All Competitions</h2>
        <p className={`${bodyFont.className} text-xs text-slate-400`}>{filtered.length} results</p>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 xl:grid-cols-4">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
        />

        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#071423] p-1">
          {[
            { key: "all", label: "All" },
            { key: "win", label: "Winner" },
            { key: "runner", label: "Runner" },
            { key: "participant", label: "Participant" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setOutcomeFilter(item.key)}
              type="button"
              className={`${bodyFont.className} rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                outcomeFilter === item.key
                  ? "bg-cyan-500/20 text-cyan-100"
                  : "text-slate-300 hover:bg-slate-700/40"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          value={deadlineFilter}
          onChange={(e) => setDeadlineFilter(e.target.value)}
          className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none`}
        >
          <option value="all">All Deadlines</option>
          <option value="upcoming">Upcoming</option>
          <option value="overdue">Overdue</option>
          <option value="none">No Deadline</option>
        </select>

        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#071423] p-1">
          {[
            { key: "all", label: "All Priority" },
            { key: "important", label: "Important" },
            { key: "normal", label: "Normal" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setImportanceFilter(item.key)}
              type="button"
              className={`${bodyFont.className} rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                importanceFilter === item.key
                  ? "bg-cyan-500/20 text-cyan-100"
                  : "text-slate-300 hover:bg-slate-700/40"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className={`${bodyFont.className} rounded-xl border border-slate-700 bg-[#0a1d31]/85 px-4 py-6 text-sm text-slate-300`}>
          Loading your competitions...
        </p>
      ) : error ? (
        <p className={`${bodyFont.className} rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-6 text-sm text-red-200`}>
          {error}
        </p>
      ) : filtered.length === 0 ? (
        <p className={`${bodyFont.className} rounded-xl border border-slate-700 bg-[#0a1d31]/85 px-4 py-6 text-sm text-slate-300`}>
          No competitions match your filters.
        </p>
      ) : (
        <div className="grid gap-3">
          {filtered.map((comp) => (
            <CompetitionCard
              key={comp._id}
              comp={comp}
              onDeleted={handleDeleted}
              onUpdated={handleUpdated}
            />
          ))}
        </div>
      )}
    </section>
  );
}
