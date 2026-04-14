"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

const PROBLEM_MAX = 300;
const SOLUTION_MAX = 500;
const LEARNING_MAX = 300;

const DOMAIN_VALUE_MAP = {
  "Web Dev": "Web Development",
  Mobile: "Mobile App",
};

const OUTCOME_VALUE_MAP = {
  "runner-up": "Runner",
  runnerup: "Runner",
  runner: "Runner",
  winner: "Win",
  win: "Win",
  participant: "Participant",
};

const ROLE_VALUE_MAP = {
  solo: "Solo",
  "team member": "Team Member",
  member: "Team Member",
  "team lead": "Team Lead",
  lead: "Team Lead",
  leader: "Team Lead",
  mentor: "Mentor",
};

function normalizeDomainValue(value) {
  const raw = String(value || "").trim();
  return DOMAIN_VALUE_MAP[raw] || raw;
}

function normalizeOutcomeValue(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const mapped = OUTCOME_VALUE_MAP[raw.toLowerCase()];
  return mapped || raw;
}

function normalizeRoleValue(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const mapped = ROLE_VALUE_MAP[raw.toLowerCase()];
  return mapped || raw;
}

function toTechStackArray(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toDateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateForm(form) {
  const errors = {};

  if (!form.title.trim()) {
    errors.title = "Title is required.";
  } else if (form.title.trim().length < 4) {
    errors.title = "Title should be at least 4 characters.";
  }

  if (form.problemStatement.trim() && form.problemStatement.trim().length < 10) {
    errors.problemStatement = "Problem statement should be at least 10 characters.";
  } else if (form.problemStatement.length > PROBLEM_MAX) {
    errors.problemStatement = `Problem statement must be ${PROBLEM_MAX} characters or less.`;
  }

  if (form.solution.trim() && form.solution.trim().length < 10) {
    errors.solution = "Solution summary should be at least 10 characters.";
  } else if (form.solution.length > SOLUTION_MAX) {
    errors.solution = `Solution summary must be ${SOLUTION_MAX} characters or less.`;
  }

  if (form.learning.trim() && form.learning.trim().length < 10) {
    errors.learning = "Key learning should be at least 10 characters.";
  } else if (form.learning.length > LEARNING_MAX) {
    errors.learning = `Key learning must be ${LEARNING_MAX} characters or less.`;
  }

  if (form.certificateUrl.trim() && !isValidHttpUrl(form.certificateUrl.trim())) {
    errors.certificateUrl = "Enter a valid http or https URL.";
  }

  if (form.githubUrl.trim() && !isValidHttpUrl(form.githubUrl.trim())) {
    errors.githubUrl = "Enter a valid GitHub URL.";
  }

  if (form.demoUrl.trim() && !isValidHttpUrl(form.demoUrl.trim())) {
    errors.demoUrl = "Enter a valid demo URL.";
  }

  if (
    form.teamSize &&
    (!Number.isInteger(Number(form.teamSize)) || Number(form.teamSize) < 1 || Number(form.teamSize) > 20)
  ) {
    errors.teamSize = "Team size must be a whole number between 1 and 20.";
  }

  if ((form.outcome === "Win" || form.outcome === "Runner") && form.solution.trim().length < 10) {
    errors.solution = "For winning outcomes, add a meaningful solution summary.";
  }

  if (!form.outcome.trim()) {
    errors.outcome = "Please select an outcome.";
  }

  if (!form.domain.trim()) {
    errors.domain = "Please select a domain.";
  }

  if (!form.deadline) {
    errors.deadline = "Please select a deadline.";
  }

  return errors;
}

function FieldLabel({ icon, text, required = false }) {
  return (
    <span className={`${bodyFont.className} inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-slate-400`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-blue-300" aria-hidden="true">
        {icon}
      </svg>
      {text}
      {required ? <span className="text-blue-300">*</span> : null}
    </span>
  );
}

const iconTitle = <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h10M4 18h7" />;
const iconOrganizer = <path strokeLinecap="round" strokeLinejoin="round" d="M4 21h16M6 21V8l6-4 6 4v13" />;
const iconRole = <path strokeLinecap="round" strokeLinejoin="round" d="M15 19v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />;
const iconOutcome = <path strokeLinecap="round" strokeLinejoin="round" d="M8 15h8M8 11h8M8 7h8M5 19h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" />;
const iconDomain = <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 0v18" />;
const iconCalendar = <path strokeLinecap="round" strokeLinejoin="round" d="M8 2v3M16 2v3M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />;
const iconLink = <path strokeLinecap="round" strokeLinejoin="round" d="M9 12a3 3 0 0 1 0-4.2l1.8-1.8a3 3 0 1 1 4.2 4.2L14 11m1 1a3 3 0 0 1 0 4.2l-1.8 1.8a3 3 0 1 1-4.2-4.2L10 13" />;
const iconTeam = <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m16 0h3m-1.5-7a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" />;
const iconStack = <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5" />;
const iconProblem = <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10 3h4l7 7v4l-7 7h-4l-7-7v-4l7-7Z" />;
const iconSolution = <path strokeLinecap="round" strokeLinejoin="round" d="M5 12l4 4L19 6" />;
const iconLearning = <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />;
const iconStar = <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3Z" />;

function inputClass(hasError) {
  return `${bodyFont.className} mt-2 w-full rounded-xl border bg-[#071423] px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
    hasError ? "border-red-500" : "border-slate-700"
  }`;
}

function textareaClass(hasError) {
  return `${bodyFont.className} mt-2 w-full rounded-xl border bg-[#071423] px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
    hasError ? "border-red-500" : "border-slate-700"
  }`;
}

function SectionCard({ title, subtitle, children, className = "" }) {
  return (
    <section className={`section-focus-blue rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-4 shadow-[0_20px_50px_-40px_rgba(59,130,246,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/35 sm:p-5 ${className}`}>
      <p className="text-[11px] uppercase tracking-[0.16em] text-blue-300/90">{title}</p>
      {subtitle ? <p className="mt-1 text-xs text-slate-400">{subtitle}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function EditCompetition() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [form, setForm] = useState({
    title: "",
    organizer: "",
    role: "",
    outcome: "",
    domain: "",
    important: false,
    problemStatement: "",
    solution: "",
    learning: "",
    techStackText: "",
    certificateUrl: "",
    githubUrl: "",
    demoUrl: "",
    teamSize: "",
    deadline: "",
  });
  const [isFetching, setIsFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const problemCount = form.problemStatement.length;
  const solutionCount = form.solution.length;
  const learningCount = form.learning.length;

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setIsFetching(true);
        const res = await fetch(`/api/competitions/${id}`);
        const data = await res.json();

        if (!data?.success) {
          toastError(data?.message || "Failed to load competition");
          return;
        }

        const entry = data.data || {};
        setForm({
          title: entry.title || "",
          organizer: entry.organizer || "",
          role: normalizeRoleValue(entry.role),
          outcome: normalizeOutcomeValue(entry.outcome),
          domain: normalizeDomainValue(entry.domain),
          important: Boolean(entry.isImportant ?? entry.important),
          problemStatement: entry.problemStatement || "",
          solution: entry.solution || "",
          learning: entry.learning || "",
          techStackText: Array.isArray(entry.techStack) ? entry.techStack.join(", ") : "",
          certificateUrl: entry.certificateUrl || "",
          githubUrl: entry.githubUrl || "",
          demoUrl: entry.demoUrl || "",
          teamSize: entry.teamSize ? String(entry.teamSize) : "",
          deadline: toDateInputValue(entry.deadline),
        });
      } catch {
        toastError("Unable to load competition");
      } finally {
        setIsFetching(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!id) {
      toastError("Invalid competition id");
      return;
    }

    const formErrors = validateForm(form);
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      toastError("Please fix validation errors");
      return;
    }

    setErrors({});
    setLoading(true);

    const payload = {
      title: form.title.trim(),
      organizer: form.organizer.trim(),
      role: form.role.trim(),
      outcome: form.outcome,
      domain: form.domain,
      isImportant: Boolean(form.important),
      important: Boolean(form.important),
      problemStatement: form.problemStatement.trim(),
      solution: form.solution.trim(),
      learning: form.learning.trim(),
      certificateUrl: form.certificateUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      demoUrl: form.demoUrl.trim(),
      teamSize: form.teamSize ? Number(form.teamSize) : null,
      techStack: toTechStackArray(form.techStackText),
      deadline: form.deadline || null,
    };

    try {
      const res = await fetch(`/api/competitions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data?.success) {
        toastError(data?.message || "Update failed");
        return;
      }

      toastSuccess("Updated successfully!");
      router.push("/dashboard");
    } catch {
      toastError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <main className="bg-[radial-gradient(circle_at_top_left,#18244d_0%,#071428_42%,#02060f_100%)]">
      <div className="mx-auto max-w-5xl px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <header className="form-reveal mb-6 rounded-3xl border border-blue-800/30 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.25),rgba(8,47,73,0.1)_40%,rgba(2,6,23,0.2)_70%)] p-6 shadow-[0_30px_70px_-45px_rgba(59,130,246,0.6)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-blue-300`}>Update Entry</p>
            <h1 className={`${headingFont.className} mt-2 text-3xl font-bold text-white sm:text-4xl`}>Edit Competition</h1>
            <p className={`${bodyFont.className} mt-2 text-sm text-slate-300`}>
              Refine this entry with better details, links, and clearer outcomes.
            </p>
          </div>
          <Link
            href="/dashboard"
            className={`${bodyFont.className} rounded-xl border border-slate-600 bg-slate-800/35 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:text-white`}
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      {isFetching ? (
        <div className="form-reveal form-reveal-delay-1 rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-44 rounded bg-slate-700/60" />
            <div className="h-10 rounded bg-slate-800/70" />
            <div className="h-10 rounded bg-slate-800/70" />
            <div className="h-28 rounded bg-slate-800/70" />
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <SectionCard className="form-reveal form-reveal-delay-1" title="Core Details" subtitle="Required context for title, role, outcome and timeline.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <FieldLabel icon={iconTitle} text="Title" required />
                <input name="title" value={form.title} onChange={handleChange} className={inputClass(Boolean(errors.title))} required />
                {errors.title ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.title}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconOrganizer} text="Organizer" />
                <input name="organizer" value={form.organizer} onChange={handleChange} className={inputClass(false)} />
              </label>

              <label className="block">
                <FieldLabel icon={iconRole} text="Role" />
                <select name="role" value={form.role} onChange={handleChange} className={inputClass(false)}>
                  <option value="">Select role...</option>
                  <option value="Solo">Solo</option>
                  <option value="Team Member">Team Member</option>
                  <option value="Team Lead">Team Lead</option>
                  <option value="Mentor">Mentor</option>
                </select>
              </label>

              <label className="block">
                <FieldLabel icon={iconOutcome} text="Outcome" required />
                <select name="outcome" value={form.outcome} onChange={handleChange} className={inputClass(Boolean(errors.outcome))} required>
                  <option value="" disabled>Select outcome...</option>
                  <option value="Participant">Participant</option>
                  <option value="Runner">Runner-up</option>
                  <option value="Win">Winner</option>
                </select>
                {errors.outcome ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.outcome}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconDomain} text="Domain" required />
                <select name="domain" value={form.domain} onChange={handleChange} className={inputClass(Boolean(errors.domain))} required>
                  <option value="" disabled>Select domain...</option>
                  <option value="Web Development">Web Development</option>
                  <option value="AI / ML">AI / ML</option>
                  <option value="Mobile App">Mobile App</option>
                  <option value="Blockchain">Blockchain</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Data Science">Data Science</option>
                  <option value="IoT">IoT</option>
                  <option value="Other">Other</option>
                </select>
                {errors.domain ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.domain}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconCalendar} text="Deadline" required />
                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  className={`${inputClass(Boolean(errors.deadline))} pr-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-90 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:brightness-125`}
                  required
                />
                {errors.deadline ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.deadline}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconTeam} text="Team Size" />
                <input
                  type="number"
                  min="1"
                  max="20"
                  name="teamSize"
                  value={form.teamSize}
                  onChange={handleChange}
                  className={inputClass(Boolean(errors.teamSize))}
                />
                {errors.teamSize ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.teamSize}</p> : null}
              </label>
            </div>
          </SectionCard>

          <SectionCard className="form-reveal form-reveal-delay-2" title="Project Links" subtitle="Optional links that enhance trust and power Profile Visibility analytics.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <FieldLabel icon={iconLink} text="Certificate URL" />
                <input
                  type="url"
                  name="certificateUrl"
                  value={form.certificateUrl}
                  onChange={handleChange}
                  className={inputClass(Boolean(errors.certificateUrl))}
                />
                {errors.certificateUrl ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.certificateUrl}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconLink} text="GitHub URL" />
                <input type="url" name="githubUrl" value={form.githubUrl} onChange={handleChange} className={inputClass(Boolean(errors.githubUrl))} />
                {errors.githubUrl ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.githubUrl}</p> : null}
              </label>

              <label className="block sm:col-span-2">
                <FieldLabel icon={iconLink} text="Demo URL" />
                <input type="url" name="demoUrl" value={form.demoUrl} onChange={handleChange} className={inputClass(Boolean(errors.demoUrl))} />
                {errors.demoUrl ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.demoUrl}</p> : null}
              </label>
            </div>
          </SectionCard>

          <SectionCard className="form-reveal form-reveal-delay-3" title="Technical Details" subtitle="Describe stack, challenge, solution, and your key learning.">
            <div className="space-y-4">
              <label className="block">
                <FieldLabel icon={iconStack} text="Tech Stack (comma separated)" />
                <input name="techStackText" value={form.techStackText} onChange={handleChange} className={inputClass(false)} />
              </label>

              <label className="block">
                <FieldLabel icon={iconProblem} text="Problem Statement" />
                <textarea
                  name="problemStatement"
                  value={form.problemStatement}
                  onChange={handleChange}
                  rows={4}
                  maxLength={PROBLEM_MAX}
                  className={textareaClass(Boolean(errors.problemStatement))}
                />
                <p className={`${bodyFont.className} mt-1 text-right text-xs ${problemCount >= PROBLEM_MAX ? "text-red-300" : "text-slate-500"}`}>
                  {problemCount}/{PROBLEM_MAX}
                </p>
                {errors.problemStatement ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.problemStatement}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconSolution} text="Solution Summary" />
                <textarea name="solution" value={form.solution} onChange={handleChange} rows={4} maxLength={SOLUTION_MAX} className={textareaClass(Boolean(errors.solution))} />
                <p className={`${bodyFont.className} mt-1 text-right text-xs ${solutionCount >= SOLUTION_MAX ? "text-red-300" : "text-slate-500"}`}>
                  {solutionCount}/{SOLUTION_MAX}
                </p>
                {errors.solution ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.solution}</p> : null}
              </label>

              <label className="block">
                <FieldLabel icon={iconLearning} text="Key Learning" />
                <textarea name="learning" value={form.learning} onChange={handleChange} rows={3} maxLength={LEARNING_MAX} className={textareaClass(Boolean(errors.learning))} />
                <p className={`${bodyFont.className} mt-1 text-right text-xs ${learningCount >= LEARNING_MAX ? "text-red-300" : "text-slate-500"}`}>
                  {learningCount}/{LEARNING_MAX}
                </p>
                {errors.learning ? <p className={`${bodyFont.className} mt-1 text-xs text-red-300`}>{errors.learning}</p> : null}
              </label>

              <label className={`${bodyFont.className} inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200 transition hover:bg-amber-500/15`}>
                <input
                  type="checkbox"
                  name="important"
                  checked={form.important}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-600 bg-[#071423]"
                />
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                  {iconStar}
                </svg>
                Mark as important
                <span className="text-xs text-amber-100/80" title="Important entries are highlighted on your public profile.">
                  Important entries are highlighted on your public profile.
                </span>
              </label>
            </div>
          </SectionCard>

          <div className="form-reveal form-reveal-delay-4 sticky bottom-3 z-10">
            <button
              disabled={loading}
              className={`${bodyFont.className} w-full rounded-2xl border border-blue-400/60 bg-blue-500 px-4 py-3 text-base font-semibold text-white shadow-[0_20px_45px_-25px_rgba(59,130,246,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <span className="inline-flex items-center gap-2">
                {loading ? (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                    <path d="M21 12a9 9 0 0 1-9 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : null}
                {loading ? "Updating Competition..." : "Update Competition"}
              </span>
            </button>
          </div>
        </form>
      )}
      </div>
      </main>
    </div>
  );
}
