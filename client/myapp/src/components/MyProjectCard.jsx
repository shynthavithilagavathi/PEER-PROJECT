function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function getTechnologies(project) {
  if (Array.isArray(project.techStack) && project.techStack.length) return project.techStack;
  if (Array.isArray(project.tags) && project.tags.length) return project.tags;
  if (project.technology) return [project.technology];
  return [];
}

function EditIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.86 3.49 3.65 3.65M4 20l4.09-.91L20.51 6.67a2.58 2.58 0 0 0-3.65-3.65L4.44 15.44 4 20Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v5M14 11v5M9 7V4h6v3m-9 0 1 13h10l1-13" />
    </svg>
  );
}

function MyProjectCard({ project, onEdit, onDelete }) {
  const technologies = getTechnologies(project).slice(0, 3);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-[#182526] p-5 shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-[#7F9C91]/40 hover:shadow-black/25 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="shrink-0 text-xs text-[#AAB7B2]">{formatDate(project.createdDate || project.createdAt)}</span>
      </div>

      <div className="mt-5 min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C7A66A]">{project.category || "Project"}</p>
        <h2 className="mt-2 truncate text-xl font-bold tracking-tight text-[#F3EFE6]" title={project.title}>
          {project.title || "Untitled project"}
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#AAB7B2]">
          {project.description || "No description has been added yet."}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {technologies.length ? (
          technologies.map((technology) => (
            <span key={technology} className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-[#B9C5C0]">
              {technology}
            </span>
          ))
        ) : (
          <span className="text-xs text-[#6F807A]">No technologies added</span>
        )}
      </div>

      <div className="mt-6 flex gap-3 border-t border-white/[0.07] pt-4">
        <button
          type="button"
          onClick={() => onEdit(project.id)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#7F9C91] px-3 py-2.5 text-sm font-semibold text-[#101A1B] transition hover:bg-[#C7A66A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#182526]"
          aria-label={`Edit ${project.title || "project"}`}
        >
          <EditIcon />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(project)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm font-semibold text-[#D1D9D5] transition hover:border-red-300/50 hover:bg-red-400/10 hover:text-red-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#182526]"
          aria-label={`Delete ${project.title || "project"}`}
        >
          <TrashIcon />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>
    </article>
  );
}

export default MyProjectCard;
