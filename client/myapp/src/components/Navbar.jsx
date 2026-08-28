import { useState } from "react";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../utils/firebase";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, authLoading } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut(auth);
    setOpen(false);
    navigate("/home");
  }

  return (
    <nav className="text-[#F5F1E8] bg-[#142A28] shadow-lg">
    
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex gap-3 items-center">
        
          <span className="text-3xl  text-[#F5F1E8] font-extrabold tracking-wide">Peer Project Hub</span>
        </div>

        <div className="hidden items-center gap-6 text-sm font-medium md:flex md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
          <a href="/home" className="transition text-[#AAB7B2] hover:text-[#C7A66A]">Home</a>
          <a href="/bookmarks" className="transition text-[#AAB7B2] hover:text-[#C7A66A]">Bookmarks</a>
          <a href="/my-projects" className="transition text-[#AAB7B2] hover:text-[#C7A66A]">My Projects</a>
          <a href="/profile" className="transition text-[#AAB7B2] hover:text-[#C7A66A]">Profile</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-[#AAB7B2] hover:text-[#C7A66A] focus:outline-none"
            aria-label="Toggle menu"
          >
            {open ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {authLoading ? (
            <span className="hidden md:inline-block rounded-full border border-slate-600 px-3 py-1.5 text-sm font-medium text-[#AAB7B2]">
              Loading…
            </span>
          ) : user ? (
            <button
              onClick={handleLogout}
              className="hidden md:inline-block rounded-full border border-slate-600 px-3 py-1.5 text-sm font-medium text-[#AAB7B2] transition hover:text-[#C7A66A] hover:border-[#C7A66A]"
            >
              Logout
            </button>
          ) : (
            <>
              <a
              href="/login"
              className="hidden md:inline-block rounded-full border border-slate-600 px-3 py-1.5 text-sm font-medium text-[#AAB7B2] transition hover:text-[#C7A66A] hover:border-[#C7A66A]"
            >
              Login
            </a>
            <a
              href="/signup"
              className="rounded-full bg-[#7F9C91] px-3 py-1.5 text-sm font-semibold text-slate-950 transition hover:bg-[#C7A66A]"
            >
              Sign up
            </a>
            </>
          )}
        </div>
      </div>

     
      {open && (
        <div className="md:hidden">
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}>
            <div className="absolute inset-0 bg-black/50" />
          </div>

          <div className="fixed right-0 top-0 z-50 h-full w-1/2 bg-[#101A1B] p-4">
            <div className="flex flex-col gap-4">
              <a href="/home" className="block px-3 py-2 text-[#AAB7B2] hover:text-[#C7A66A]">Home</a>
              <a href="/bookmarks" className="block px-3 py-2 text-[#AAB7B2] hover:text-[#C7A66A]">Bookmarks</a>
              <a href="/my-projects" className="block px-3 py-2 text-[#AAB7B2] hover:text-[#C7A66A]">My Projects</a>
              <a href="/profile" className="block px-3 py-2 text-[#AAB7B2] hover:text-[#C7A66A]">Profile</a>

              <div className="mt-4 pt-4 border-t border-slate-700">
                {authLoading ? (
                  <span className="block px-3 py-2 text-[#AAB7B2]">Loading…</span>
                ) : user ? (
                  <button onClick={handleLogout} className="block px-3 py-2 text-left text-[#AAB7B2] hover:text-[#C7A66A]">Logout</button>
                ) : (
                  <a href="/login" className="block px-3 py-2 text-[#AAB7B2] hover:text-[#C7A66A]">Login</a>
                )}

              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;