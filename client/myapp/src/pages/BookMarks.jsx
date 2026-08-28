import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ShareProject from "../components/ShareProject.jsx";

const COLORS = {
  pageBg: "#101A1B",
  cardBg: "#182526",
  primary: "#7F9C91",
  accent: "#C7A66A",
  mainText: "#F3EFE6",
  secondaryText: "#AAB7B2",
};

// Bookmarks are the projects you have liked — they live in MongoDB on your user.
function BookMarks() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  async function loadBookmarks() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest("/profile/me", {}, true);
      setBookmarks(data.likedProjects || []);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadBookmarks();
  }, [user]);

  // Removing a bookmark simply unlikes the project in MongoDB.
  async function removeBookmark(projectId) {
    setActionError("");
    try {
      await apiRequest(`/projects/${projectId}/like`, { method: "DELETE" }, true);
      setBookmarks((prev) => prev.filter((p) => p._id !== projectId));
    } catch (error) {
      setActionError(error.message);
    }
  }

  if (!authLoading && !user) {
    return (
      <main style={{ backgroundColor: COLORS.pageBg, color: COLORS.mainText, minHeight: "100vh" }} className="p-6 md:p-10">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Please log in to see your bookmarks</h1>
          <p className="mt-2 text-sm" style={{ color: COLORS.secondaryText }}>Projects you like will be saved here.</p>
          <button onClick={() => navigate("/login?returnTo=/bookmarks")} className="mt-5 rounded-lg px-4 py-2 font-bold" style={{ backgroundColor: COLORS.primary, color: COLORS.pageBg }}>
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      style={{ backgroundColor: COLORS.pageBg, color: COLORS.mainText, minHeight: "100vh" }}
      className="p-6 md:p-10"
    >
      <section className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold" style={{ color: COLORS.mainText }}>
            My Bookmarks
          </h1>
          <p className="mt-1" style={{ color: COLORS.secondaryText }}>
            Projects you saved by liking them.
          </p>
        </header>

        {actionError && (
          <p role="alert" className="mb-5 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{actionError}</p>
        )}

        {loading ? (
          <div className="animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-sm" style={{ color: COLORS.secondaryText }}>
            Loading your bookmarks…
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-300/30 bg-red-400/10 p-8 text-center">
            <h2 className="text-lg font-semibold">Could not load bookmarks</h2>
            <p className="mt-2 text-sm text-red-200">{loadError}</p>
            <button onClick={loadBookmarks} className="mt-4 rounded-lg px-4 py-2 font-semibold" style={{ backgroundColor: COLORS.primary, color: COLORS.pageBg }}>
              Try Again
            </button>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 2h8l4 4v16l-8-4-8 4V6l2-4z" fill={COLORS.accent} />
            </svg>
            <h2 className="text-2xl mt-4" style={{ color: COLORS.mainText }}>
              No saved projects yet
            </h2>
            <p className="mt-2 text-sm" style={{ color: COLORS.secondaryText }}>
              Like a project and it will appear here.
            </p>
            <button
              onClick={() => navigate("/home")}
              className="mt-6 inline-block px-4 py-2 rounded"
              style={{ backgroundColor: COLORS.primary, color: COLORS.pageBg }}
            >
              Explore Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((p) => (
              <article
                key={p._id}
                className="relative cursor-pointer rounded-lg transition hover:-translate-y-0.5"
                style={{ backgroundColor: COLORS.cardBg }}
                onClick={() => navigate(`/projects/${p._id}`)}
              >
                <div className="p-4">
                  <h3 className="text-lg font-semibold" style={{ color: COLORS.mainText }}>
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm" style={{ color: COLORS.secondaryText }}>
                    {p.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(p.tags || []).map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-1 rounded-full"
                        style={{ backgroundColor: "rgba(127,156,145,0.12)", color: COLORS.primary }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm" style={{ color: COLORS.secondaryText }}>
                      By {p.owner?.name || "Anonymous"}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={p.githubLink}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1 rounded text-sm"
                        style={{ backgroundColor: COLORS.primary, color: COLORS.pageBg }}
                      >
                        GitHub
                      </a>
                      <a
                        href={p.demoLink}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1 rounded text-sm"
                        style={{ border: `1px solid ${COLORS.accent}`, color: COLORS.accent }}
                      >
                        Live Demo
                      </a>
                      <span onClick={(e) => e.stopPropagation()}>
                        <ShareProject title={p.title} projectId={p._id} compact onGuestAction={() => navigate("/login?returnTo=/bookmarks")} />
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeBookmark(p._id);
                  }}
                  aria-label="Remove bookmark"
                  className="absolute top-3 right-3 p-2 rounded"
                  style={{ backgroundColor: "transparent" }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M6 2h12v18l-6-3-6 3V2z" fill={COLORS.accent} />
                  </svg>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default BookMarks;
