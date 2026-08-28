function getInitials(name) {
  return name
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "YOU";
}

function ProfileHeader({ profile, completion, onPhotoChange, onPhotoRemove, onEdit }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#182526] shadow-xl shadow-black/10">
      <div className="h-24 bg-gradient-to-r from-[#253737] via-[#314442] to-[#7F9C91]/70 sm:h-28" />
      <div className="px-5 pb-6 sm:px-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col items-start gap-2">
              <div className="relative h-24 w-24 shrink-0 rounded-2xl border-4 border-[#182526] bg-[#7F9C91] shadow-lg shadow-black/20">
              {profile.photo ? <img src={profile.photo} alt={`${profile.name || "Your"} profile`} className="h-full w-full rounded-xl object-cover" /> : <span className="flex h-full w-full items-center justify-center rounded-xl text-xl font-black text-[#101A1B]">{getInitials(profile.name)}</span>}
              <label htmlFor="profile-photo" className="absolute -bottom-2 -right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#182526] bg-[#C7A66A] text-[#101A1B] transition hover:scale-105 focus-within:ring-2 focus-within:ring-[#F3EFE6]" title="Upload a profile photo">
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 19l1.8-9.1A2 2 0 0 1 6.76 8.3H9l1.1-1.7h3.8L15 8.3h2.24a2 2 0 0 1 1.96 1.6L21 19H3Z" /></svg>
                <input id="profile-photo" type="file" accept="image/*" className="sr-only" onChange={onPhotoChange} />
                <span className="sr-only">Change profile photo</span>
              </label>
              {profile.photo && (
                <button
                  type="button"
                  onClick={onPhotoRemove}
                  className="absolute -bottom-2 -left-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#182526] bg-red-400/90 text-[#101A1B] transition hover:scale-105 hover:bg-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6]"
                  title="Remove profile photo"
                  aria-label="Remove profile photo"
                >
                  <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              )}
              </div>
            </div>
            <div><h1 className="text-2xl font-black tracking-tight text-[#F3EFE6] sm:text-3xl">{profile.name || "Your name"}</h1><p className="mt-1 text-sm font-medium text-[#C7A66A]">{profile.headline || "Add your professional headline"}</p><p className="mt-1.5 text-sm text-[#AAB7B2]">{profile.location || "Add your location"}</p></div>
          </div>
          <button type="button" onClick={onEdit} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#7F9C91]/60 px-4 py-2.5 text-sm font-semibold text-[#DCE5E0] transition hover:border-[#C7A66A] hover:bg-[#C7A66A]/10 hover:text-[#F3EFE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#182526]">Edit Profile</button>
        </div>
        <div className="mt-6 border-t border-white/[0.07] pt-5"><div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[#F3EFE6]">Profile completion</span><span className="font-bold text-[#C7A66A]">{completion}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-black/20" role="progressbar" aria-label="Profile completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}><div className="h-full rounded-full bg-gradient-to-r from-[#7F9C91] to-[#C7A66A] transition-all duration-500" style={{ width: `${completion}%` }} /></div><p className="mt-2 text-xs text-[#AAB7B2]">Complete your profile to help peers and recruiters understand your strengths.</p></div>
      </div>
    </section>
  );
}

export default ProfileHeader;
