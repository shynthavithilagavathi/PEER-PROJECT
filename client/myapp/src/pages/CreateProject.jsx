import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";

function CreateProject() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [github, setGithub] = useState("");
  const [demo, setDemo] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handlePublish(e) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Please enter a project title and description before publishing.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          githubLink: github,
          demoLink: demo,
        }),
      }, true);
      navigate("/my-projects");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-white/10 bg-[#182526] p-8 text-center">
          <h1 className="text-xl font-bold">Please log in to publish a project</h1>
          <p className="mt-2 text-sm text-[#AAB7B2]">Only logged-in users can share projects with the community.</p>
          <button
            onClick={() => navigate("/login?returnTo=/create-project")}
            className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]"
          >
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  const tagList = tags.split(",").map(t => t.trim()).filter(Boolean);

  return (
    <main className="font-sans p-6 bg-[#101A1B] min-h-screen text-[#F3EFE6]">
      <div className="max-w-3xl  mx-auto">
        <h1 className="text-2xl font-semibold text-[#F3EFE6] mb-2">Create Project</h1>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>
        )}

        <form onSubmit={handlePublish} className="grid gap-4 w-full max-w-2xl">
          <div>
            <label className="block text-sm text-[#F3EFE6]">Project Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Project Title" className="w-full px-3 py-2 rounded-md bg-[#182526] border border-transparent text-[#F3EFE6] placeholder:text-[#AAB7B2] focus:outline-none focus:ring-2 focus:ring-[#7F9C91] focus:border-[#7F9C91]" />
          </div>

          <div>
            <label className="block text-sm text-[#F3EFE6]">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="A short description of your project" rows={4} className="w-full px-3 py-2 rounded-md bg-[#182526] border border-transparent text-[#F3EFE6] placeholder:text-[#AAB7B2] resize-none focus:outline-none focus:ring-2 focus:ring-[#7F9C91] focus:border-[#7F9C91]" />
          </div>

          <div>
            <label className="block text-sm text-[#F3EFE6]">Tags (comma separated)</label>
            <input value={tags} onChange={e => setTags(e.target.value)} placeholder="React, Node.js, MongoDB" className="w-full px-3 py-2 rounded-md bg-[#182526] border border-transparent text-[#F3EFE6] placeholder:text-[#AAB7B2] focus:outline-none focus:ring-2 focus:ring-[#7F9C91] focus:border-[#7F9C91]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-[#F3EFE6]">GitHub Link</label>
              <input value={github} onChange={e => setGithub(e.target.value)} placeholder="https://github.com/your/repo" className="w-full px-3 py-2 rounded-md bg-[#182526] border border-transparent text-[#F3EFE6] placeholder:text-[#AAB7B2] focus:outline-none focus:ring-2 focus:ring-[#7F9C91] focus:border-[#7F9C91]" />
            </div>
            <div>
              <label className="block text-sm text-[#F3EFE6]">Live Demo Link</label>
              <input value={demo} onChange={e => setDemo(e.target.value)} placeholder="https://demo.example.com" className="w-full px-3 py-2 rounded-md bg-[#182526] border border-transparent text-[#F3EFE6] placeholder:text-[#AAB7B2] focus:outline-none focus:ring-2 focus:ring-[#7F9C91] focus:border-[#7F9C91]" />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setShowPreview(s => !s)} className="px-3 py-2 rounded-md bg-[#C7A66A] text-[#05252a]">Preview Project</button>
            <button type="submit" disabled={saving} className="px-3 py-2 rounded-md bg-[#7F9C91] text-[#05252a] disabled:cursor-not-allowed disabled:opacity-60">
              {saving ? "Publishing…" : "Publish Project"}
            </button>
          </div>
        </form>

        {showPreview && (
          <section className="mt-6 p-4 rounded-lg bg-[#182526] max-w-2xl">
            <h2 className="text-xl font-semibold text-[#F3EFE6]">{title || "My Portfolio App"}</h2>
            <p className="mt-1 text-[#AAB7B2]">{description || "A portfolio project for developers."}</p>

            <div className="mt-3 flex gap-2 flex-wrap">
              {tagList.length ? tagList.map(t => (
                <span key={t} className="px-2 py-1 rounded-full text-xs" style={{ backgroundColor: '#7F9C91', color: '#05252a' }}>{t}</span>
              )) : null}
            </div>

            <div className="mt-3 flex gap-2">
              <a href={github || "#"} onClick={e => !github && e.preventDefault()} className="px-3 py-2 rounded-md text-sm" style={{ backgroundColor: '#101A1B', border: '1px solid #182526', color: '#F3EFE6' }}>GitHub</a>
              <a href={demo || "#"} onClick={e => !demo && e.preventDefault()} className="px-3 py-2 rounded-md text-sm" style={{ backgroundColor: '#101A1B', border: '1px solid #182526', color: '#F3EFE6' }}>Live Demo</a>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default CreateProject;
