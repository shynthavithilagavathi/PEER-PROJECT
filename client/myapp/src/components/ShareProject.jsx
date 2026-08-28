import { useState } from "react";
import { useAuth } from "../context/AuthContext";

// `projectId` makes the shared link point at the project page itself.
// Without it (e.g. on the detail page) we share the current URL.
function ShareProject({ title, projectId, onGuestAction, compact = false }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = projectId
    ? `${window.location.origin}/projects/${projectId}`
    : window.location.href;

  async function share() {
    if (!user) return onGuestAction();
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch { /* Closing the native share sheet is not an error for the user. */ }
      return;
    }
    setOpen(true);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return (
    <>
      <button type="button" onClick={share} className={compact ? "rounded-lg px-3 py-2 text-xs font-semibold text-[#AAB7B2] hover:text-[#F3EFE6]" : "rounded-lg border border-white/10 px-4 py-2 font-semibold text-[#F3EFE6] hover:border-[#C7A66A]"}>↗ Share</button>
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={() => setOpen(false)}><section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-[#182526] p-6" onMouseDown={(event) => event.stopPropagation()}><h2 className="text-xl font-bold text-[#F3EFE6]">Share project</h2><div className="mt-5 grid gap-3"><button onClick={copyLink} className="rounded-lg bg-[#7F9C91] px-4 py-2.5 font-bold text-[#101A1B]">Copy Link</button><a href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-[#F3EFE6]">WhatsApp Share</a><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-[#F3EFE6]">LinkedIn Share</a><a href={`https://x.com/intent/post?text=${encodedTitle}&url=${encodedUrl}`} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-[#F3EFE6]">X / Twitter Share</a></div><button onClick={() => setOpen(false)} className="mt-4 text-sm text-[#AAB7B2]">Close</button></section></div>}
      {copied && <div className="fixed bottom-5 right-5 z-[60] rounded-lg bg-[#7F9C91] px-4 py-3 text-sm font-bold text-[#101A1B]">Link copied!</div>}
    </>
  );
}

export default ShareProject;
