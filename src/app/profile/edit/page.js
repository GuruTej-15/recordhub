"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";
import TagInput from "@/components/TagInput";

const initialForm = {
  name: "",
  avatar: "",
  profilePic: "",
  profileUrl: "",
  location: "",
  college: "",
  bio: "",
  skills: [],
  githubUrl: "",
  linkedinUrl: "",
  websiteUrl: "",
};

function FieldLabel({ icon, text }) {
  return (
    <span className={`${bodyFont.className} flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-cyan-300" aria-hidden="true">
        {icon}
      </svg>
      {text}
    </span>
  );
}

const iconName = <path strokeLinecap="round" strokeLinejoin="round" d="M15 19v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m16 0h3m-1.5-7a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />;
const iconLink = <path strokeLinecap="round" strokeLinejoin="round" d="M9 12a3 3 0 0 1 0-4.2l1.8-1.8a3 3 0 1 1 4.2 4.2L14 11m1 1a3 3 0 0 1 0 4.2l-1.8 1.8a3 3 0 1 1-4.2-4.2L10 13" />;
const iconLocation = <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />;
const iconCollege = <path strokeLinecap="round" strokeLinejoin="round" d="m3 10 9-5 9 5-9 5-9-5Zm3 2.5V16c0 1.2 2.7 3 6 3s6-1.8 6-3v-3.5" />;
const iconBio = <path strokeLinecap="round" strokeLinejoin="round" d="M8 6h11M8 12h11M8 18h11M3 6h.01M3 12h.01M3 18h.01" />;
const iconEmail = <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm0 2 8 5 8-5" />;
const iconSkills = <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12M8 12h8M8 17h10M4 7h.01M4 12h.01M4 17h.01" />;
const iconGithub = <path strokeLinecap="round" strokeLinejoin="round" d="M9 19c-4 1.2-4-2-6-2m12 4v-3.1a3.5 3.5 0 0 0-.9-2.5c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.1-.4-3.6 1.4a12.4 12.4 0 0 0-6.6 0C6 1.5 4.9 1.9 4.9 1.9a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7a3.5 3.5 0 0 0-.9 2.5V21" />;
const iconLinkedIn = <path strokeLinecap="round" strokeLinejoin="round" d="M8 11v5M8 8v.01M12 16v-5m0 0v-.5a2.5 2.5 0 0 1 5 0V16M4 4h16v16H4z" />;
const iconWebsite = <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3a15.3 15.3 0 0 1 4 9 15.3 15.3 0 0 1-4 9 15.3 15.3 0 0 1-4-9 15.3 15.3 0 0 1 4-9Zm9 9a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />;

export default function EditProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState("idle");
  const [profileId, setProfileId] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data?.success) {
          if (res.status === 401) {
            router.replace("/auth/login");
            return;
          }
          throw new Error(data?.message || "Unable to load profile");
        }

        if (!cancelled) {
          setProfileId(String(data.user?.id || ""));
          setAccountEmail(String(data.user?.email || ""));
          setForm({
            name: String(data.user?.name || ""),
            avatar: String(data.user?.profilePic || data.user?.avatar || ""),
            profilePic: String(data.user?.profilePic || data.user?.avatar || ""),
            profileUrl: String(data.user?.profileUrl || ""),
            location: String(data.user?.location || ""),
            college: String(data.user?.college || ""),
            bio: String(data.user?.bio || ""),
            skills: Array.isArray(data.user?.skills) ? data.user.skills : [],
            githubUrl: String(data.user?.githubUrl || ""),
            linkedinUrl: String(data.user?.linkedinUrl || ""),
            websiteUrl: String(data.user?.websiteUrl || ""),
          });
        }
      } catch (error) {
        if (!cancelled) {
          toastError(error.message || "Unable to load profile");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const onChange = (key) => (event) => {
    setForm((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toastError("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toastError("Image must be smaller than 5MB");
      return;
    }

    try {
      setUploadingAvatar(true);

      const configRes = await fetch("/api/uploads/cloudinary", {
        cache: "no-store",
      });
      const configData = await configRes.json();

      if (!configRes.ok || !configData?.success) {
        throw new Error(configData?.message || "Cloudinary is not configured");
      }

      const cloudName = String(configData.cloudName || "");
      const uploadPreset = String(configData.uploadPreset || "");

      if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary config is incomplete");
      }

      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", uploadPreset);
      data.append("folder", "recordhub/avatars");

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: data,
      });

      const payload = await res.json();
      if (!res.ok || !payload?.secure_url) {
        throw new Error(payload?.error?.message || "Failed to upload image");
      }

      setForm((prev) => ({
        ...prev,
        avatar: payload.secure_url,
        profilePic: payload.secure_url,
      }));

      toastSuccess("Avatar uploaded");
    } catch (error) {
      toastError(error.message || "Avatar upload failed");
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  };

  const clearAvatar = () => {
    setForm((prev) => ({
      ...prev,
      avatar: "",
      profilePic: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toastError("Name is required");
      return;
    }

    try {
      setSaving(true);
      setSaveState("idle");

      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to save profile");
      }

      setSaveState("saved");
      toastSuccess("Profile updated successfully");
      await new Promise((resolve) => setTimeout(resolve, 650));
      router.push(`/profile/${data.user.id}`);
    } catch (error) {
      toastError(error.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <main className="bg-[radial-gradient(circle_at_top_left,#18244d_0%,#071428_42%,#02060f_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className={`${bodyFont.className} text-xs uppercase tracking-[0.16em] text-indigo-300`}>Profile Settings</p>
            <h1 className={`${headingFont.className} mt-1 text-3xl font-bold text-white sm:text-4xl`}>Edit Profile</h1>
          </div>
          <Link href={profileId ? `/profile/${profileId}` : "/dashboard"} className={`${bodyFont.className} rounded-lg border border-slate-600 bg-slate-800/35 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:text-white`}>
            Back
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-700/60 bg-[#0a1224]/88 p-5 shadow-[0_20px_70px_-40px_rgba(6,182,212,0.45)] sm:p-7">
          {loading ? (
            <p className={`${bodyFont.className} text-sm text-slate-400`}>Loading profile...</p>
          ) : (
            <>
              <div className="rounded-xl border border-slate-700/70 bg-slate-900/20 p-4 sm:p-5">
                <p className={`${bodyFont.className} mb-4 text-xs uppercase tracking-[0.14em] text-cyan-300/90`}>Public identity</p>
                <div className="mb-4 flex flex-wrap items-center gap-4 rounded-lg border border-slate-700/70 bg-[#071423]/70 p-3">
                  {form.avatar ? (
                    <img src={form.avatar} alt="Profile avatar preview" className="h-16 w-16 rounded-full border border-cyan-400/40 object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-600 bg-slate-800 text-xl font-bold text-slate-200">
                      {(form.name || accountEmail || "U").trim().charAt(0).toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                      id="avatar-upload"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className={`${bodyFont.className} cursor-pointer rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20`}
                    >
                      {uploadingAvatar ? "Uploading..." : "Upload Avatar"}
                    </label>
                    {form.avatar ? (
                      <button
                        type="button"
                        onClick={clearAvatar}
                        className={`${bodyFont.className} rounded-lg border border-slate-600 bg-slate-800/40 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white`}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>

                <label className="block space-y-2">
                  <FieldLabel icon={iconName} text="Name" />
                  <input
                    value={form.name}
                    onChange={onChange("name")}
                    maxLength={80}
                    className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                    placeholder="Your full name"
                    required
                  />
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.name.length}/80</p>
                </label>

                <label className="mt-4 block space-y-2">
                  <FieldLabel icon={iconLink} text="Profile URL (Custom)" />
                  <input
                    value={form.profileUrl}
                    onChange={onChange("profileUrl")}
                    maxLength={200}
                    className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                    placeholder="https://recordhub.vercel.app/profile/your-custom-url"
                  />
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>
                    Leave blank to use your username as the URL.
                  </p>
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.profileUrl.length}/200</p>
                </label>
              </div>

              <div className="rounded-xl border border-slate-700/70 bg-slate-900/20 p-4 sm:p-5">
                <p className={`${bodyFont.className} mb-4 text-xs uppercase tracking-[0.14em] text-indigo-300/90`}>Academic and about</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-2">
                    <FieldLabel icon={iconLocation} text="Location" />
                    <input
                      value={form.location}
                      onChange={onChange("location")}
                      maxLength={80}
                      className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                      placeholder="City, Country"
                    />
                    <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.location.length}/80</p>
                  </label>

                  <label className="block space-y-2">
                    <FieldLabel icon={iconCollege} text="College" />
                    <input
                      value={form.college}
                      onChange={onChange("college")}
                      maxLength={120}
                      className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                      placeholder="College or University"
                    />
                    <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.college.length}/120</p>
                  </label>
                </div>

                <label className="mt-4 block space-y-2">
                  <FieldLabel icon={iconBio} text="Bio" />
                  <textarea
                    value={form.bio}
                    onChange={onChange("bio")}
                    maxLength={300}
                    rows={5}
                    className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                    placeholder="Write a short bio for your public profile"
                  />
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.bio.length}/300</p>
                </label>
              </div>

              <div className="rounded-xl border border-slate-700/70 bg-slate-900/20 p-4 sm:p-5">
                <p className={`${bodyFont.className} mb-4 text-xs uppercase tracking-[0.14em] text-cyan-300/90`}>Skills</p>
                <label className="block space-y-2">
                  <FieldLabel icon={iconSkills} text="Signature skills" />
                  <TagInput
                    value={form.skills}
                    onChange={(nextSkills) => {
                      setForm((prev) => ({
                        ...prev,
                        skills: nextSkills,
                      }));
                    }}
                    placeholder="Python, Machine Learning, UI Design"
                    maxTags={20}
                    maxTagLength={40}
                  />
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>
                    Add skills you want highlighted on your profile, even if they are not from a competition entry.
                  </p>
                </label>
              </div>

              <div className="rounded-xl border border-slate-700/70 bg-slate-900/20 p-4 sm:p-5">
                <p className={`${bodyFont.className} mb-4 text-xs uppercase tracking-[0.14em] text-indigo-300/90`}>Social Links</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-2">
                    <FieldLabel icon={iconGithub} text="GitHub URL" />
                    <input
                      type="url"
                      value={form.githubUrl}
                      onChange={onChange("githubUrl")}
                      maxLength={300}
                      className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                      placeholder="https://github.com/your-username"
                    />
                    <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.githubUrl.length}/300</p>
                  </label>

                  <label className="block space-y-2">
                    <FieldLabel icon={iconLinkedIn} text="LinkedIn URL" />
                    <input
                      type="url"
                      value={form.linkedinUrl}
                      onChange={onChange("linkedinUrl")}
                      maxLength={300}
                      className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                      placeholder="https://www.linkedin.com/in/your-handle"
                    />
                    <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.linkedinUrl.length}/300</p>
                  </label>
                </div>

                <label className="mt-4 block space-y-2">
                  <FieldLabel icon={iconWebsite} text="Website URL" />
                  <input
                    type="url"
                    value={form.websiteUrl}
                    onChange={onChange("websiteUrl")}
                    maxLength={300}
                    className={`${bodyFont.className} w-full rounded-lg border border-slate-700 bg-[#071423] px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none`}
                    placeholder="https://yourportfolio.com"
                  />
                  <p className={`${bodyFont.className} text-xs text-slate-500`}>{form.websiteUrl.length}/300</p>
                </label>
              </div>

              <div className="rounded-xl border border-slate-700/70 bg-slate-900/20 p-4 sm:p-5">
                <p className={`${bodyFont.className} mb-3 text-xs uppercase tracking-[0.14em] text-slate-400`}>Account</p>
                <label className="block space-y-2">
                  <FieldLabel icon={iconEmail} text="Email (read-only)" />
                  <input
                    value={accountEmail || "Loading account"}
                    readOnly
                    className={`${bodyFont.className} w-full cursor-not-allowed rounded-lg border border-slate-700/80 bg-[#071423]/65 px-3 py-2.5 text-slate-400 focus:outline-none`}
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {saveState === "saved" ? (
                  <span className={`${bodyFont.className} mr-auto inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200`}>
                    Changes saved
                  </span>
                ) : null}
                <Link href={profileId ? `/profile/${profileId}` : "/dashboard"} className={`${bodyFont.className} rounded-lg border border-slate-600 bg-slate-800/35 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:text-white`}>
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className={`${bodyFont.className} rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
      </main>
    </div>
  );
}
