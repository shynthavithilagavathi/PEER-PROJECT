import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../utils/firebase";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const returnTo = new URLSearchParams(location.search).get("returnTo") || "/home";

  async function handleLogin(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(returnTo, { replace: true });
    } catch (err) { setError(err.message.replace("Firebase: ", "")); } finally { setLoading(false); }
  }

  return <main className="min-h-screen flex items-center justify-center bg-[#AAB7B2] p-6"><div className="w-full max-w-md rounded-xl bg-[#101A1B] p-8 ring-1 ring-slate-800"><div className="mb-6 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#7F9C91] font-bold text-slate-950">P</div><h1 className="mt-4 text-2xl font-extrabold text-[#AAB7B2]">Login to your account</h1><p className="mt-2 text-sm text-slate-400">Welcome back — please enter your details.</p></div>{error && <p className="mb-4 rounded-md border border-red-300/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p>}<form onSubmit={handleLogin} className="space-y-4"><label className="block text-sm font-medium text-slate-300">Email<input required value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="you@example.com" className="mt-1 block w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-[#E6EEE9] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400" /></label><label className="block text-sm font-medium text-slate-300">Password<input required value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="••••••••" className="mt-1 block w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-[#E6EEE9] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400" /></label><div className="text-right text-sm"><Link to="/signup" className="text-cyan-300 hover:underline">Create account</Link></div><button disabled={loading} type="submit" className="w-full rounded-md bg-[#7F9C91] px-4 py-2 font-semibold text-slate-950 hover:bg-[#C7A66A] disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Logging in..." : "Login"}</button></form></div></main>;
}

export default Login;
