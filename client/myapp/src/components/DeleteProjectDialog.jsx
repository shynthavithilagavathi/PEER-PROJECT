import { useEffect } from "react";

function DeleteProjectDialog({ project, onCancel, onConfirm }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#071011]/75 p-4 backdrop-blur-sm sm:items-center" role="presentation" onMouseDown={onCancel}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-project-title"
        aria-describedby="delete-project-description"
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#182526] p-6 shadow-2xl shadow-black/40"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-400/10 text-red-200">
          <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.6 2.8 17a2 2 0 0 0 1.74 3h14.92A2 2 0 0 0 21.2 17L13.7 3.6a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>
        <h2 id="delete-project-title" className="mt-4 text-xl font-bold text-[#F3EFE6]">Delete project?</h2>
        <p id="delete-project-description" className="mt-2 text-sm leading-6 text-[#AAB7B2]">
          This will permanently delete <span className="font-semibold text-[#F3EFE6]">{project.title || "this project"}</span>. This action cannot be undone.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#D1D9D5] transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6]">
            Cancel
          </button>
          <button type="button" onClick={() => onConfirm(project.id)} className="rounded-lg bg-red-400 px-4 py-2.5 text-sm font-semibold text-[#101A1B] transition hover:bg-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#182526]">
            Delete project
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteProjectDialog;
