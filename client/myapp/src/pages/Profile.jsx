import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../utils/firebase";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ProfileDetails from "../components/ProfileDetails.jsx";
import ProfileHeader from "../components/ProfileHeader.jsx";
import SkillsList from "../components/SkillsList.jsx";
import SocialLinks from "../components/SocialLinks.jsx";

// The profile components expect a `photo` field, MongoDB stores `profileImage`.
function toUiShape(dbProfile) {
  return {
    name: dbProfile.name || "",
    headline: dbProfile.headline || "",
    bio: dbProfile.bio || "",
    linkedin: dbProfile.linkedin || "",
    email: dbProfile.email || "",
    phone: dbProfile.phone || "",
    location: dbProfile.location || "",
    skills: Array.isArray(dbProfile.skills) ? dbProfile.skills : [],
    education: dbProfile.education || "",
    github: dbProfile.github || "",
    portfolio: dbProfile.portfolio || "",
    photo: dbProfile.profileImage || "",
    createdCount: (dbProfile.createdProjects || []).length,
    likedCount: (dbProfile.likedProjects || []).length,
  };
}

function calculateCompletion(profile) {
  const fields = [profile.photo, profile.name, profile.headline, profile.bio, profile.linkedin, profile.email, profile.phone, profile.location, profile.skills.length, profile.education, profile.github || profile.portfolio];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function Profile() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadProfile() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest("/profile/me", {}, true);
      setProfile(toUiShape(data));
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  function handlePhotoChange(event) {
    const imageFile = event.target.files?.[0];
    if (!imageFile) return;
    if (!imageFile.type.startsWith("image/")) {
      setNotice("Please choose an image file.");
      return;
    }

    // Small images are stored as a text link (data URL) directly on the profile.
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await apiRequest("/profile/me", { method: "PUT", body: JSON.stringify({ profileImage: reader.result }) }, true);
        await loadProfile();
        setNotice("Profile photo updated.");
      } catch (error) {
        setNotice(error.message);
      }
    };
    reader.readAsDataURL(imageFile);
  }

  async function handlePhotoRemove() {
    if (!window.confirm("Remove your profile photo?")) return;
    try {
      await apiRequest("/profile/me", { method: "PUT", body: JSON.stringify({ profileImage: "" }) }, true);
      await loadProfile();
      setNotice("Profile photo removed.");
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
    } finally {
      navigate("/login");
    }
  }

  if (authLoading || (loading && user)) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-3xl animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-sm text-[#AAB7B2]">Loading your profile…</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Please log in to see your profile</h1>
          <p className="mt-2 text-sm text-[#AAB7B2]">Your profile is available once you sign in.</p>
          <button onClick={() => navigate("/login?returnTo=/profile")} className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]">Go to Login</button>
        </div>
      </main>
    );
  }

  if (loadError || !profile) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Could not load your profile</h1>
          <p className="mt-2 text-sm text-[#AAB7B2]">{loadError || "Please try again."}</p>
          <button onClick={loadProfile} className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]">Try Again</button>
        </div>
      </main>
    );
  }

  const completion = calculateCompletion(profile);

  return (
    <main className="min-h-screen bg-[#101A1B] text-[#F3EFE6]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#C7A66A]">Your space</p>
        <ProfileHeader profile={profile} completion={completion} onPhotoChange={handlePhotoChange} onPhotoRemove={handlePhotoRemove} onEdit={() => navigate("/edit-profile")} />
        {notice && <p className="mt-4 rounded-lg border border-[#7F9C91]/30 bg-[#7F9C91]/10 px-4 py-3 text-sm text-[#C7DDD4]" role="status">{notice}</p>}

        <section className="mt-5 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6"><p className="text-sm text-[#AAB7B2]">Projects created</p><p className="mt-2 text-3xl font-black tracking-tight text-[#F3EFE6]">{profile.createdCount}</p><p className="mt-1 text-xs text-[#74847E]">Projects shared with the community</p></div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6"><p className="text-sm text-[#AAB7B2]">Projects liked</p><p className="mt-2 text-3xl font-black tracking-tight text-[#F3EFE6]">{profile.likedCount}</p><p className="mt-1 text-xs text-[#74847E]">See them on the Bookmarks page</p></div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6"><p className="text-sm text-[#AAB7B2]">Profile strength</p><p className="mt-2 text-3xl font-black tracking-tight text-[#F3EFE6]">{completion}%</p><p className="mt-1 text-xs text-[#74847E]">Add details to improve discoverability</p></div>
        </section>

        <div className="mt-5 space-y-5"><ProfileDetails profile={profile} /><SkillsList skills={profile.skills} /><SocialLinks profile={profile} /></div>

        <section className="mt-5 rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold text-[#F3EFE6]">Account settings</h2><p className="mt-1 text-sm text-[#AAB7B2]">Manage your sign-in and account access.</p></div><div className="flex flex-wrap gap-3"><button type="button" onClick={handleLogout} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6]">Log out</button></div></div>
        </section>
      </div>
    </main>
  );
}

export default Profile;
