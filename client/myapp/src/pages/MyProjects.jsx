import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import DeleteProjectDialog from "../components/DeleteProjectDialog.jsx";
import MyProjectCard from "../components/MyProjectCard.jsx";

function PlusIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function EmptyProjects({ onCreate }) {
  return (
    <section className="rounded-2xl border border-dashed border-[#7F9C91]/35 bg-[#182526] px-6 py-14 text-center sm:px-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7F9C91]/15 text-[#C7A66A]">
        <svg aria-hidden="true" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 3.75h8.25L18 7.5v12.75H6V3.75Z" />
          <path strokeLinecap="round" d="M14 3.75V7.5h4M9 12h6m-6 3h4" />
        </svg>
      </div>
      <h2 className="mt-5 text-xl font-bold text-[#F3EFE6]">No projects yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#AAB7B2]">
        Your published projects will appear here. Start sharing what you have been building with the community.
      </p>
      <button type="button" onClick={onCreate} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#7F9C91] px-4 py-2.5 text-sm font-semibold text-[#101A1B] transition hover:bg-[#C7A66A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#182526]">
        <PlusIcon />
        Create Your First Project
      </button>
    </section>
  );
}

function MyProjects() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();

  const [myProjects, setMyProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [projectToDelete, setProjectToDelete] = useState(null);

  // The profile endpoint returns createdProjects already filled with project data.
  async function loadMyProjects() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest("/profile/me", {}, true);
      // MyProjectCard expects `id`, MongoDB gives `_id`, so we copy it over.
      setMyProjects((data.createdProjects || []).map((project) => ({ ...project, id: project._id })));
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadMyProjects();
  }, [user]);

  async function handleDelete(projectId) {
    setDeleteError("");
    try {
      await apiRequest(`/projects/${projectId}`, { method: "DELETE" }, true);
      setMyProjects((prev) => prev.filter((project) => project.id !== projectId));
      setProjectToDelete(null);
    } catch (error) {
      setDeleteError(error.message);
      setProjectToDelete(null);
    }
  }

  function goToCreateProject() {
    navigate("/create-project");
  }

  if (!authLoading && !user) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Please log in to see your projects</h1>
          <p className="mt-2 text-sm text-[#AAB7B2]">Your workspace is available once you sign in.</p>
          <button onClick={() => navigate("/login?returnTo=/my-projects")} className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]">
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101A1B] text-[#F3EFE6]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="mb-8 flex flex-col gap-5 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#C7A66A]">Workspace</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#F3EFE6] sm:text-4xl">My Projects</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#AAB7B2] sm:text-base">
              Manage the projects you have shared with the Peer Project Hub community.
            </p>
          </div>
          <button type="button" onClick={goToCreateProject} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#7F9C91] px-4 py-3 text-sm font-bold text-[#101A1B] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#C7A66A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101A1B] sm:w-auto">
            <PlusIcon />
            Create Project
          </button>
        </header>

        {deleteError && (
          <p role="alert" className="mb-5 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{deleteError}</p>
        )}

        {loading ? (
          <div className="animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-[#AAB7B2]">Loading your projects…</div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-300/30 bg-red-400/10 p-8 text-center">
            <h4 className="text-lg font-semibold text-[#F3EFE6]">Could not load your projects</h4>
            <p className="mt-2 text-sm text-red-200">{loadError}</p>
            <button className="mt-4 rounded-lg bg-[#7F9C91] px-4 py-2 font-semibold text-[#101A1B]" onClick={loadMyProjects}>
              Try Again
            </button>
          </div>
        ) : myProjects.length ? (
          <>
            <div className="mb-5">
              <p className="text-sm text-[#AAB7B2]">
                <span className="font-semibold text-[#F3EFE6]">{myProjects.length}</span> {myProjects.length === 1 ? "project" : "projects"} published
              </p>
            </div>
            <section aria-label="Your projects" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {myProjects.map((project) => (
                <MyProjectCard key={project.id} project={project} onEdit={(projectId) => navigate(`/edit-project/${projectId}`)} onDelete={setProjectToDelete} />
              ))}
            </section>
          </>
        ) : (
          <EmptyProjects onCreate={goToCreateProject} />
        )}
      </div>

      <DeleteProjectDialog project={projectToDelete} onCancel={() => setProjectToDelete(null)} onConfirm={handleDelete} />
    </main>
  );
}

export default MyProjects;
