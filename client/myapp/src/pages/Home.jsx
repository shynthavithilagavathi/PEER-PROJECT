import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import GuestActionModal from "../components/GuestActionModal.jsx";
import ShareProject from "../components/ShareProject.jsx";
import heroImage from "../assets/image.png";


const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

function Home() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [likeError, setLikeError] = useState("");

  const [recentlyViewed, setRecentlyViewed] = useState(() => readStorage("recentlyViewedProjects", []));

  const [activeTag, setActiveTag] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState("Latest");
  const [visibleCount, setVisibleCount] = useState(6);

  const tags = ["React", "AI", "Portfolio", "JavaScript", "NodeJS", "UIUX"];
  const categories = ["All", "Web App", "Mobile App", "AI", "UI/UX"];

  // Load all projects from the backend when the page opens.
  async function loadProjects() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest("/projects");
      setProjects(data);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    localStorage.setItem("recentlyViewedProjects", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  function viewProject(p, state) {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((x) => x.id !== p._id);
      return [{ id: p._id, title: p.title, creator: p.owner?.name || "Anonymous" }, ...filtered].slice(0, 3);
    });
    navigate(`/projects/${p._id}`, { state });
  }

  // Guests get a login prompt instead of performing the action.
  function requireLogin() {
    setLikeError("");
    setGuestModalOpen(true);
  }

  // Optimistically update the heart, then roll back if the API fails.
  async function toggleLike(project) {
    if (!user) return requireLogin();
    const wasLiked = profile?.likedProjects?.some((liked) => liked._id === project._id);

    function rollback() {
      setProjects((prev) =>
        prev.map((item) =>
          item._id === project._id
            ? { ...item, likeCount: wasLiked ? item.likeCount + 1 : item.likeCount - 1 }
            : item
        )
      );
      setLikeError("Could not save your like. Please try again.");
    }

    setLikeError("");
    setProjects((prev) =>
      prev.map((item) =>
        item._id === project._id
          ? { ...item, likeCount: wasLiked ? item.likeCount - 1 : item.likeCount + 1 }
          : item
      )
    );

    try {
      await apiRequest(`/projects/${project._id}/like`, { method: wasLiked ? "DELETE" : "POST" }, true);
      await refreshProfile();
    } catch {
      rollback();
    }
  }

  function openComments(project) {
    viewProject(project, { scrollToComments: true });
  }

  const filtered = useMemo(() => {
    let list = [...projects];
    if (activeTag) list = list.filter((p) => (p.tags || []).map((t) => t.toLowerCase()).includes(activeTag.toLowerCase()));
    if (categoryFilter !== "All") list = list.filter((p) => p.category === categoryFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => {
        const source = `${p.title} ${p.description || ""} ${(p.tags || []).join(" ")}`.toLowerCase();
        return source.includes(q);
      });
    }
    if (sortBy === "Latest") list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sortBy === "Most Liked") list.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
    return list;
  }, [projects, activeTag, categoryFilter, search, sortBy]);

  const tagSuggestions = useMemo(() => {
    if (search.trim()) return [];
    const tagSet = new Set();
    for (const p of projects) {
      for (const t of p.tags || []) tagSet.add(t);
    }
    return Array.from(tagSet).slice(0, 6);
  }, [projects, search]);

  const projectSuggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set();
    const list = [];
    for (const p of projects) {
      if (list.length >= 6) break;
      const key = p.title.toLowerCase();
      if (seen.has(key)) continue;
      const source = `${p.title} ${p.description || ""} ${(p.tags || []).join(" ")}`.toLowerCase();
      if (source.includes(q)) {
        seen.add(key);
        list.push(p);
      }
    }
    return list;
  }, [projects, search]);

  const featured = filtered[0] || projects[0];

  function clearFilters() {
    setActiveTag("");
    setCategoryFilter("All");
    setSearch("");
    setSortBy("Latest");
  }

  useEffect(() => {
    // keep visibleCount within bounds when filters change
    setVisibleCount(6);
  }, [activeTag, categoryFilter, search, sortBy]);

  const visibleProjects = filtered.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-[#101A1B] text-[#F3EFE6]">


      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="lg:max-w-xl">
              <h1 className="text-4xl font-black tracking-tight text-[#F3EFE6] md:text-5xl">Showcase What You Build.</h1>
              <p className="mt-4 max-w-xl text-base text-[#AAB7B2] md:text-lg">
                Discover projects, share your work, and connect with developers.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  className="rounded-lg bg-[#7F9C91] px-5 py-3 font-semibold text-[#101A1B] transition hover:bg-[#C7A66A]"
                  onClick={() => navigate("/my-projects")}
                >
                  Publish Project
                </button>
                <button
                  className="rounded-lg border border-white/10 bg-transparent px-5 py-3 font-semibold text-[#F3EFE6] transition hover:border-[#C7A66A] hover:text-[#C7A66A]"
                  onClick={() => {
                    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Explore Projects
                </button>
              </div>
            </div>
            <img
              src={heroImage}
              alt="Peer Project Hub hero illustration"
              className="w-full max-w-md rounded-2xl border border-white/10 lg:w-[560px] lg:max-w-none lg:shrink-0"
            />
          </div>
        </section>

        <section className="mb-8">
          <h3 className="mb-3 text-xl font-bold text-[#F3EFE6]">Trending Technologies</h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <button
                key={t}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  activeTag === t
                    ? "border-[#7F9C91] bg-[#7F9C91]/10 text-[#7F9C91]"
                    : "border-transparent bg-white/5 text-[#AAB7B2] hover:border-white/10 hover:text-[#F3EFE6]"
                }`}
                onClick={() => setActiveTag((prev) => (prev === t ? "" : t))}
              >
                #{t}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4 inline-flex rounded-full bg-[#C7A66A] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#101A1B]">
            Project of the Week
          </div>
          {!featured ? (
            <div className="rounded-2xl bg-[#182526] p-5 text-sm text-[#AAB7B2]">No projects have been published yet.</div>
          ) : (
            <div className="rounded-2xl bg-[#182526] p-5 md:p-6">
              <div>
                <h2 className="text-2xl font-bold text-[#F3EFE6]">{featured.title}</h2>
                <p className="mt-2 line-clamp-3 text-[#AAB7B2]">{featured.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(featured.tags || []).map((t) => (
                    <button
                      key={t}
                      className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-[#AAB7B2] transition hover:text-[#F3EFE6]"
                      onClick={() => setActiveTag(t)}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
                <div className="mt-3 text-sm text-[#AAB7B2]">By {featured.owner?.name || "Anonymous"}</div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={featured.githubLink} target="_blank" rel="noreferrer" className="rounded-lg bg-[#7F9C91] px-3 py-2 text-sm font-semibold text-[#101A1B]">GitHub</a>
                  <a href={featured.demoLink} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-3 py-2 text-sm font-semibold text-[#F3EFE6]">Live Demo</a>
                  <button className="rounded-lg bg-transparent px-3 py-2 text-sm font-semibold text-[#AAB7B2] hover:text-[#F3EFE6]" onClick={() => viewProject(featured)}>
                    View Project
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        <section id="explore" className="pb-6">
          <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h3 className="text-xl font-bold text-[#F3EFE6]">Explore Latest Projects</h3>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative lg:w-72 w-full">
                <input
                  placeholder="Search projects"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  className="w-full rounded-lg border border-white/10 bg-transparent px-3 py-2 pr-10 text-[#F3EFE6] placeholder:text-[#AAB7B2] focus:border-[#7F9C91] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Search"
                  onClick={() => {
                    setSearchFocused(false);
                    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#AAB7B2] transition hover:text-[#C7A66A]"
                >
                  <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <path strokeLinecap="round" d="m20 20-3.5-3.5" />
                  </svg>
                </button>
                {searchFocused && (tagSuggestions.length > 0 || projectSuggestions.length > 0) && (
                  <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-[#182526] shadow-xl shadow-black/30">
                    {projectSuggestions.length > 0 ? (
                      <ul>
                        {projectSuggestions.map((p) => (
                          <li key={p._id}>
                            <button
                              type="button"
                              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition hover:bg-[#253737]"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSearchFocused(false);
                                setSearch(p.title);
                              }}
                            >
                              <span className="truncate text-[#F3EFE6]">{p.title}</span>
                              <span className="shrink-0 text-xs text-[#AAB7B2]">{(p.tags || []).slice(0, 2).join(", ") || "Project"}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <>
                        <p className="px-3 pt-2.5 text-[11px] font-bold uppercase tracking-wider text-[#74847E]">Suggested tags</p>
                        <ul>
                          {tagSuggestions.map((t) => (
                            <li key={t}>
                              <button
                                type="button"
                                className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition hover:bg-[#253737] ${
                                  activeTag === t ? "text-[#7F9C91]" : "text-[#F3EFE6]"
                                }`}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setSearch("");
                                  setActiveTag(t);
                                  setSearchFocused(false);
                                }}
                              >
                                <span className="truncate">#{t}</span>
                                {activeTag !== t && <span className="shrink-0 text-[11px] text-[#AAB7B2]">Browse projects</span>}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    className={`rounded-full px-3 py-1.5 text-sm ${
                      categoryFilter === c
                        ? "bg-white/10 text-[#F3EFE6]"
                        : "bg-transparent text-[#AAB7B2] hover:text-[#F3EFE6]"
                    }`}
                    onClick={() => setCategoryFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#182526] px-3 py-2 text-[#F3EFE6] focus:border-[#7F9C91] focus:outline-none"
              >
                <option>Latest</option>
                <option>Most Liked</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-[#AAB7B2]">Loading projects…</div>
          ) : loadError ? (
            <div className="rounded-2xl border border-red-300/30 bg-red-400/10 p-8 text-center">
              <h4 className="text-lg font-semibold text-[#F3EFE6]">Could not load projects</h4>
              <p className="mt-2 text-sm text-[#F1BDBD]">{loadError}</p>
              <button className="mt-4 rounded-lg bg-[#7F9C91] px-4 py-2 font-semibold text-[#101A1B]" onClick={loadProjects}>
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#182526] p-8 text-center text-[#AAB7B2]">
              <h4 className="text-lg font-semibold text-[#F3EFE6]">No projects found</h4>
              <p className="mt-2">Try a different search or filter.</p>
              <button
                className="mt-4 rounded-lg border border-white/10 px-4 py-2 font-semibold text-[#F3EFE6]"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleProjects.map((p) => {
                  const liked = !!profile?.likedProjects?.some((likedProject) => likedProject._id === p._id);
                  return (
                    <div
                      key={p._id}
                      className="group relative cursor-pointer overflow-hidden rounded-2xl bg-[#182526] shadow-lg shadow-black/10 transition hover:-translate-y-0.5"
                      onClick={() => viewProject(p)}
                    >
                      <div className="p-4">
                        <h4 className="text-lg font-bold text-[#F3EFE6]">{p.title}</h4>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {(p.tags || []).map((t) => (
                            <button
                              key={t}
                              className="rounded-full bg-white/5 px-2 py-1 text-[11px] text-[#AAB7B2]"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveTag(t);
                              }}
                            >
                              #{t}
                            </button>
                          ))}
                        </div>
                        <div className="mt-3 text-sm text-[#AAB7B2]">By {p.owner?.name || "Anonymous"}</div>
                        <div className="mt-4 flex items-center gap-1">
                          <button
                            className={`rounded-lg bg-transparent px-3 py-2 text-xs font-semibold ${liked ? "text-red-400" : "text-[#F3EFE6]"}`}
                            aria-label="Like"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(p);
                            }}
                          >
                            ❤️ {p.likeCount || 0}
                          </button>
                          <button
                            className="rounded-lg bg-transparent px-3 py-2 text-xs font-semibold text-[#AAB7B2] transition hover:bg-white/5 hover:text-[#7F9C91]"
                            aria-label="View comments"
                            title="View comments"
                            onClick={(e) => {
                              e.stopPropagation();
                              openComments(p);
                            }}
                          >
                            💬 Comment
                          </button>
                          <span onClick={(e) => e.stopPropagation()}>
                            <ShareProject title={p.title} projectId={p._id} compact onGuestAction={requireLogin} />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-6 flex justify-center">
                  <button className="rounded-lg bg-[#7F9C91] px-5 py-3 font-semibold text-[#101A1B]" onClick={() => setVisibleCount((v) => v + 3)}>
                    Load More Projects
                  </button>
                </div>
              )}
            </>
          )}

          {likeError && (
            <div role="alert" className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-red-400/90 px-4 py-3 text-sm font-semibold text-[#101A1B]">
              {likeError}
            </div>
          )}

          {recentlyViewed && recentlyViewed.length > 0 && (
            <section className="mt-8">
              <h4 className="mb-3 text-lg font-bold text-[#F3EFE6]">Recently Viewed</h4>
              <div className="grid gap-3 md:grid-cols-3">
                {recentlyViewed.map((p) => (
                  <div key={p.id} className="cursor-pointer rounded-xl border border-white/10 bg-[#182526] p-4" onClick={() => navigate(`/projects/${p.id}`)}>
                    <div className="font-semibold text-[#F3EFE6]">{p.title}</div>
                    <div className="mt-1 text-sm text-[#AAB7B2]">By {p.creator}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>

        <footer className="mt-8 flex flex-col gap-3 border-t border-white/5 py-6 text-sm text-[#AAB7B2] md:flex-row md:items-center md:justify-between">
          <div>Peer Project Hub</div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <a href="tel:9514378705" className="hover:text-[#F3EFE6]">Phone: 9514378705</a>
            <a href="mailto:shynthavithilagavathi@gmail.com" className="hover:text-[#F3EFE6]">Email: shynthavithilagavathi@gmail.com</a>
          </div>
          <div>© {new Date().getFullYear()} Peer Project Hub</div>
        </footer>
      </main>

      <GuestActionModal open={guestModalOpen} onClose={() => setGuestModalOpen(false)} />
    </div>
  );
}

export default Home;
