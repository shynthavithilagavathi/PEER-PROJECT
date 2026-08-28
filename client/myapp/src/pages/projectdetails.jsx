import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import GuestActionModal from "../components/GuestActionModal.jsx";
import ShareProject from "../components/ShareProject.jsx";
import CommentSection from "../components/commendsection.jsx";

function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, refreshProfile } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [likeError, setLikeError] = useState("");
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const commentsRef = useRef(null);

  // Fetch this one project from MongoDB using its ID.
  async function loadProject() {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await apiRequest(`/projects/${id}`);
      setProject(data);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!loading && project && location.state?.scrollToComments) {
      const timer = setTimeout(() => {
        commentsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loading, project, location.state]);

  const liked = !!project && !!profile?.likedProjects?.some((likedProject) => likedProject._id === project._id);

  // Optimistic like/unlike with rollback when the request fails.
  async function toggleLike() {
    if (!user) return setGuestModalOpen(true);

    setLikeError("");
    const wasLiked = liked;
    setProject((prev) => ({ ...prev, likeCount: wasLiked ? prev.likeCount - 1 : prev.likeCount + 1 }));

    try {
      await apiRequest(`/projects/${project._id}/like`, { method: wasLiked ? "DELETE" : "POST" }, true);
      await refreshProfile();
    } catch (error) {
      setProject((prev) => ({ ...prev, likeCount: wasLiked ? prev.likeCount + 1 : prev.likeCount - 1 }));
      setLikeError(error.message || "Could not save your like. Please try again.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101A1B] py-12 text-[#F3EFE6]">
        <div className="mx-auto max-w-5xl animate-pulse px-4">
          <div className="h-48 rounded-2xl bg-[#182526]" />
        </div>
      </main>
    );
  }

  if (notFound || !project) {
    return (
      <main className="min-h-screen bg-[#101A1B] py-12 text-[#F3EFE6]">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-2xl bg-[#182526] p-8 text-center">
            <h1 className="text-2xl font-bold">Project not found</h1>
            <p className="mt-2 text-sm text-[#AAB7B2]">The project you are looking for does not exist or may have been removed.</p>
            <button className="mt-4 rounded-md bg-[#7F9C91] px-4 py-2 font-semibold text-[#101A1B]" onClick={() => navigate("/home")}>Back to Home</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101A1B] text-[#F3EFE6] py-12">
      <div className="mx-auto max-w-5xl px-4">
        <header className="mb-6 flex items-center justify-between">
          <button className="text-sm text-[#AAB7B2] hover:text-[#F3EFE6]" onClick={() => navigate("/home")}>← Back to Projects</button>
        </header>

        <section className="mb-6 rounded-2xl bg-[#182526] p-6">
          <div>
            <div className="text-sm text-[#AAB7B2]">By {project.owner?.name || "Anonymous"} • {new Date(project.createdAt).toLocaleDateString()}</div>
            <h1 className="mt-2 text-3xl font-bold text-[#F3EFE6]">{project.title}</h1>

            <div className="mt-4 flex flex-wrap gap-2">
              {(project.tags || []).map((tag) => (
                <span key={tag} className="inline-block rounded-full bg-white/5 px-3 py-1 text-xs text-[#AAB7B2]">#{tag}</span>
              ))}
            </div>

            {/* Like and Share actions */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={toggleLike}
                aria-label="Like"
                className={`flex items-center gap-2 rounded-md px-4 py-2 font-semibold transition ${
                  liked ? "bg-red-400/20 text-red-300" : "bg-white/5 text-[#F3EFE6] hover:text-[#C7A66A]"
                }`}
              >
                ❤️ {project.likeCount || 0} {liked ? "Liked" : "Like"}
              </button>
              <ShareProject title={project.title} projectId={project._id} onGuestAction={() => setGuestModalOpen(true)} />
            </div>
            {likeError && <p role="alert" className="mt-3 text-sm text-red-300">{likeError}</p>}

            <div className="mt-4 flex gap-3">
              <a className="rounded-md bg-[#7F9C91] px-4 py-2 font-semibold text-[#101A1B]" href={project.demoLink} target="_blank" rel="noreferrer">Live Demo</a>
              <a className="rounded-md border border-white/10 px-4 py-2 text-[#F3EFE6]" href={project.githubLink} target="_blank" rel="noreferrer">View on GitHub</a>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-[#182526] p-5 text-[#AAB7B2]">
            <h3 className="text-lg font-semibold text-[#F3EFE6]">About this project</h3>
            <p className="mt-2 whitespace-pre-line text-sm">{project.description}</p>
          </div>

          <div className="rounded-2xl bg-[#182526] p-5 text-[#AAB7B2]">
            <h3 className="text-lg font-semibold text-[#F3EFE6]">Tech Stack</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {(project.tags || []).length ? (
                project.tags.map((tech) => (
                  <span key={tech} className="inline-block rounded-full bg-white/5 px-3 py-1 text-xs text-[#AAB7B2]">{tech}</span>
                ))
              ) : (
                <span className="text-sm">No tech stack added yet.</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4">
          <div className="rounded-2xl bg-[#182526] p-5 text-[#AAB7B2]">
            <h3 className="text-lg font-semibold text-[#F3EFE6]">Creator</h3>
            <div className="mt-3 flex items-center gap-3">
              {project.owner?.profileImage ? (
                <img src={project.owner.profileImage} alt={project.owner?.name} className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-xl font-semibold text-[#F3EFE6]">
                  {(project.owner?.name || "U").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="font-medium text-[#F3EFE6]">{project.owner?.name || "Anonymous"}</div>
                {project.owner?.headline && <div className="text-sm">{project.owner.headline}</div>}
              </div>
            </div>
          </div>
        </div>

        {/* Comments for this project only */}
        <div ref={commentsRef} className="scroll-mt-24"><CommentSection projectId={project._id} /></div>
      </div>

      <GuestActionModal open={guestModalOpen} onClose={() => setGuestModalOpen(false)} />
    </main>
  );
}

export default ProjectDetails;
