import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";

function Field({ label, helper, children }) {
  return (
    <label className="block text-sm font-medium text-[#DCE5E0]">
      {label}
      {helper && <span className="ml-2 text-xs font-normal text-[#74847E]">{helper}</span>}
      {children}
    </label>
  );
}

function EditProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the saved profile from MongoDB so the form starts filled in.
  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest("/profile/me", {}, true);
        setProfile({ ...data, skills: (data.skills || []).join(", ") });
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  function updateField(event) {
    const name = event.target.name;
    setProfile((current) => ({ ...current, [name]: event.target.value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/profile/me", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          headline: profile.headline,
          bio: profile.bio,
          phone: profile.phone,
          location: profile.location,
          education: profile.education,
          linkedin: profile.linkedin,
          github: profile.github,
          portfolio: profile.portfolio,
          skills: profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
        }),
      }, true);
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "mt-2 w-full rounded-lg border border-white/10 bg-[#101A1B] px-3 py-2.5 text-[#F3EFE6] placeholder:text-[#6F807A] focus:border-[#7F9C91] focus:outline-none focus:ring-2 focus:ring-[#7F9C91]/25";

  if (loading) {
    return <main className="min-h-screen bg-[#101A1B] px-4 py-8 text-[#F3EFE6]"><div className="mx-auto max-w-3xl animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-sm text-[#AAB7B2]">Loading profile…</div></main>;
  }

  if (loadError || !profile) {
    return (
      <main className="min-h-screen bg-[#101A1B] px-4 py-8 text-[#F3EFE6]">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Please log in to edit your profile</h1>
          <p className="mt-2 text-sm text-[#AAB7B2]">{loadError}</p>
          <button onClick={() => navigate("/login?returnTo=/edit-profile")} className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]">Go to Login</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101A1B] px-4 py-8 text-[#F3EFE6] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => navigate("/profile")} className="text-sm font-semibold text-[#AAB7B2] transition hover:text-[#C7A66A]">← Back to profile</button>
        <h1 className="mt-4 text-3xl font-black tracking-tight">Edit Profile</h1>
        <p className="mt-2 text-sm text-[#AAB7B2]">Keep it simple—add the information that best represents you.</p>

        {error && <p role="alert" className="mt-4 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

        <form onSubmit={handleSave} className="mt-7 space-y-5 rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name"><input required className={inputClass} name="name" value={profile.name || ""} onChange={updateField} placeholder="Your full name" /></Field>
            <Field label="Professional headline"><input className={inputClass} name="headline" value={profile.headline || ""} onChange={updateField} placeholder="e.g. Frontend Developer" /></Field>
            <Field label="Email address" helper="(from your login, read only)"><input disabled className={`${inputClass} opacity-60`} name="email" type="email" value={profile.email || ""} readOnly /></Field>
            <Field label="Phone number"><input className={inputClass} name="phone" value={profile.phone || ""} onChange={updateField} placeholder="Your phone number" /></Field>
            <Field label="Location"><input className={inputClass} name="location" value={profile.location || ""} onChange={updateField} placeholder="City, Country" /></Field>
            <Field label="Education"><input className={inputClass} name="education" value={profile.education || ""} onChange={updateField} placeholder="Degree, college, graduation year" /></Field>
          </div>
          <Field label="Short bio" helper="A few lines about your goals and interests"><textarea className={inputClass} name="bio" value={profile.bio || ""} onChange={updateField} rows="4" placeholder="Tell people a little about yourself" /></Field>
          <Field label="Skills" helper="Separate each skill with a comma"><input className={inputClass} name="skills" value={profile.skills || ""} onChange={updateField} placeholder="React, JavaScript, Figma" /></Field>
          <div className="grid gap-5 sm:grid-cols-2"><Field label="LinkedIn URL"><input className={inputClass} name="linkedin" type="url" value={profile.linkedin || ""} onChange={updateField} placeholder="https://linkedin.com/in/username" /></Field><Field label="GitHub URL"><input className={inputClass} name="github" type="url" value={profile.github || ""} onChange={updateField} placeholder="https://github.com/username" /></Field></div>
          <Field label="Portfolio website"><input className={inputClass} name="portfolio" type="url" value={profile.portfolio || ""} onChange={updateField} placeholder="https://yourportfolio.com" /></Field>
          <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end"><button type="button" onClick={() => navigate("/profile")} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#DCE5E0] transition hover:bg-white/5">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-[#7F9C91] px-4 py-2.5 text-sm font-bold text-[#101A1B] transition hover:bg-[#C7A66A] disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button></div>
        </form>
      </div>
    </main>
  );
}

export default EditProfile;
