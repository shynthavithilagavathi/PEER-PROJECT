import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../utils/api";

function EditProject() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", description: "", tags: "", githubLink: "", demoLink: "", status: "In Progress" });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the project so the form starts filled in.
  useEffect(() => {
    async function loadProject() {
      try {
        const project = await apiRequest(`/projects/${id}`);
        setForm({
          title: project.title || "",
          description: project.description || "",
          tags: (project.tags || []).join(", "),
          githubLink: project.githubLink || "",
          demoLink: project.demoLink || "",
          status: project.status || "In Progress",
        });
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [id]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        }),
      }, true);
      navigate("/my-projects");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "mt-2 w-full rounded-lg border border-white/10 bg-[#101A1B] px-3 py-2.5 text-[#F3EFE6] placeholder:text-[#6F807A] focus:border-[#7F9C91] focus:outline-none focus:ring-2 focus:ring-[#7F9C91]/25";

  if (loading) {
    return <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]"><div className="mx-auto mt-16 max-w-3xl animate-pulse rounded-2xl bg-[#182526] p-14 text-center text-sm text-[#AAB7B2]">Loading project…</div></main>;
  }

  if (loadError) {
    return (
      <main className="min-h-screen bg-[#101A1B] p-6 text-[#F3EFE6]">
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-red-300/30 bg-red-400/10 p-8 text-center">
          <h1 className="text-xl font-bold">{loadError}</h1>
          <button onClick={() => navigate("/my-projects")} className="mt-5 rounded-lg bg-[#7F9C91] px-4 py-2 font-bold text-[#101A1B]">Back to My Projects</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101A1B] px-4 py-8 text-[#F3EFE6] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => navigate("/my-projects")} className="text-sm font-semibold text-[#AAB7B2] transition hover:text-[#C7A66A]">← Back to My Projects</button>
        <h1 className="mt-4 text-3xl font-black tracking-tight">Edit Project</h1>
        <p className="mt-2 text-sm text-[#AAB7B2]">Only the project owner can save changes.</p>

        {error && <p role="alert" className="mt-4 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

        <form onSubmit={handleSave} className="mt-7 space-y-5 rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-7">
          <label className="block text-sm font-medium text-[#DCE5E0]">
            Project title
            <input required name="title" value={form.title} onChange={updateField} placeholder="Project Title" className={inputClass} />
          </label>

          <label className="block text-sm font-medium text-[#DCE5E0]">
            Description
            <textarea required name="description" value={form.description} onChange={updateField} rows="4" placeholder="Describe your project" className={`${inputClass} resize-none`} />
          </label>

          <label className="block text-sm font-medium text-[#DCE5E0]">
            Tags (comma separated)
            <input name="tags" value={form.tags} onChange={updateField} placeholder="React, Node.js, MongoDB" className={inputClass} />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#DCE5E0]">
              GitHub link
              <input name="githubLink" type="url" value={form.githubLink} onChange={updateField} placeholder="https://github.com/your/repo" className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-[#DCE5E0]">
              Live demo link
              <input name="demoLink" type="url" value={form.demoLink} onChange={updateField} placeholder="https://demo.example.com" className={inputClass} />
            </label>
          </div>

          <label className="block text-sm font-medium text-[#DCE5E0]">
            Status
            <select name="status" value={form.status} onChange={updateField} className={inputClass}>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Draft</option>
              <option>Open Source</option>
            </select>
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => navigate("/my-projects")} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#DCE5E0] transition hover:bg-white/5">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-[#7F9C91] px-4 py-2.5 text-sm font-bold text-[#101A1B] transition hover:bg-[#C7A66A] disabled:cursor-not-allowed disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default EditProject;
