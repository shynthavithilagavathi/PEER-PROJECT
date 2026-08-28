import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../utils/firebase";
import { apiRequest } from "../utils/api";

function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const returnTo = new URLSearchParams(location.search).get("returnTo") || "/home";

  async function handleSignup(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await updateProfile(credential.user, { displayName: form.name });
      await apiRequest("/profile/me", { method: "PUT", body: JSON.stringify({ name: form.name }) }, true);
      navigate(returnTo, { replace: true });
    } catch (err) { setError(err.message.replace("Firebase: ", "")); } finally { setLoading(false); }
  }

  return <main className="min-h-screen flex items-center justify-center bg-[#AAB7B2] p-6"><div className="w-full max-w-md rounded-xl bg-[#101A1B] p-8 ring-1 ring-slate-800"><div className="mb-6 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#7F9C91] font-bold text-slate-950">P</div><h1 className="mt-4 text-2xl font-extrabold text-[#AAB7B2]">Create an account</h1><p className="mt-2 text-sm text-slate-400">Join Peer Project Hub</p></div>{error && <p className="mb-4 rounded-md border border-red-300/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p>}<form onSubmit={handleSignup} className="space-y-4"><label className="block text-sm font-medium text-slate-300">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} type="text" placeholder="Your name" className="mt-1 block w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-[#E6EEE9] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400" /></label><label className="block text-sm font-medium text-slate-300">Email<input required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" placeholder="you@example.com" className="mt-1 block w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-[#E6EEE9] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400" /></label><label className="block text-sm font-medium text-slate-300">Password<input required minLength="6" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} type="password" placeholder="At least 6 characters" className="mt-1 block w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-[#E6EEE9] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400" /></label><button disabled={loading} type="submit" className="w-full rounded-md bg-[#7F9C91] px-4 py-2 font-semibold text-slate-950 hover:bg-[#C7A66A] disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button></form><p className="mt-4 text-center text-sm text-slate-500">Already have an account? <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`} className="text-cyan-300 hover:underline">Log in</Link></p></div></main>;
}

export default Signup;
