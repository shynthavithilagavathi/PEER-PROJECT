import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api";
import { useAuth } from "../context/AuthContext";

// Shows all comments for one project and lets logged-in users post/delete their own.
function CommentSection({ projectId }) {
  const { user, profile, refreshProfile } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function loadComments() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest(`/projects/${projectId}/comments`);
      setComments(data);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const content = newComment.trim();
    if (!content) {
      setFormError("Please write something before posting.");
      return;
    }

    setFormError("");
    setSaving(true);
    try {
      const created = await apiRequest(`/projects/${projectId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }, true);
      setComments((prev) => [created, ...prev]);
      setNewComment("");
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(commentId) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await apiRequest(`/comments/${commentId}`, { method: "DELETE" }, true);
      setComments((prev) => prev.filter((comment) => comment._id !== commentId));
      refreshProfile();
    } catch (error) {
      setFormError(error.message);
    }
  }

  return (
    <section className="mt-8 rounded-2xl bg-[#182526] p-5 sm:p-6">
      <h3 className="text-lg font-semibold text-[#F3EFE6]">Comments ({comments.length})</h3>

      {/* Write a comment — only for logged-in users */}
      {user ? (
        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            rows="3"
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder="Share your feedback about this project…"
            className="w-full resize-none rounded-lg border border-white/10 bg-[#101A1B] px-3 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F807A] focus:border-[#7F9C91] focus:outline-none focus:ring-2 focus:ring-[#7F9C91]/25"
          />
          {formError && <p role="alert" className="mt-2 text-sm text-red-300">{formError}</p>}
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#7F9C91] px-4 py-2 text-sm font-bold text-[#101A1B] transition hover:bg-[#C7A66A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Posting…" : "Post Comment"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-4 rounded-lg border border-white/10 bg-[#101A1B] px-4 py-3 text-sm text-[#AAB7B2]">
          Please{" "}
          <Link to={`/login?returnTo=/projects/${projectId}`} className="font-semibold text-[#C7A66A] hover:underline">
            log in
          </Link>{" "}
          to join the conversation.
        </p>
      )}

      {/* List of comments */}
      {loading ? (
        <div className="animate-pulse mt-5 rounded-lg bg-white/5 p-6 text-center text-sm text-[#AAB7B2]">Loading comments…</div>
      ) : loadError ? (
        <div className="mt-5 rounded-lg border border-red-300/30 bg-red-400/10 p-5 text-center">
          <p className="text-sm text-red-200">{loadError}</p>
          <button onClick={loadComments} className="mt-3 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-semibold text-[#F3EFE6]">
            Try Again
          </button>
        </div>
      ) : comments.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-[#AAB7B2]">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {comments.map((comment) => (
            <li key={comment._id} className="flex gap-3 rounded-xl bg-[#101A1B] p-4">
              {comment.author?.profileImage ? (
                <img src={comment.author.profileImage} alt={comment.author?.name || "User"} className="h-10 w-10 shrink-0 rounded-full object-cover" />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7F9C91]/20 text-sm font-bold text-[#B7D0C6]">
                  {(comment.author?.name || "U").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#F3EFE6]">{comment.author?.name || "Anonymous"}</span>
                  <span className="shrink-0 text-xs text-[#6F807A]">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-[#AAB7B2]">{comment.content}</p>
                {profile && comment.author?._id === profile._id && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    className="mt-2 text-xs font-semibold text-red-300 transition hover:text-red-200"
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default CommentSection;
