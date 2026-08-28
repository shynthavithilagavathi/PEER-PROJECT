import { useNavigate } from "react-router-dom";

function GuestActionModal({ open, onClose }) {
  const navigate = useNavigate();
  if (!open) return null;

  function goToLogin() {
    navigate(`/login?returnTo=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#182526] p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <h2 className="text-xl font-bold text-[#F3EFE6]">Log in to continue</h2>
        <p className="mt-2 text-sm leading-6 text-[#AAB7B2]">Please log in to like, comment, or share projects.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#DCE5E0] hover:bg-white/5">Cancel</button>
          <button onClick={goToLogin} className="rounded-lg bg-[#7F9C91] px-4 py-2.5 text-sm font-bold text-[#101A1B] hover:bg-[#C7A66A]">Login</button>
        </div>
      </section>
    </div>
  );
}

export default GuestActionModal;
