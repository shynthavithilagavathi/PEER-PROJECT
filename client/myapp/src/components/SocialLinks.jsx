const links = [{ key: "github", label: "GitHub", mark: "GH" }, { key: "linkedin", label: "LinkedIn", mark: "in" }, { key: "portfolio", label: "Portfolio", mark: "↗" }];

function SocialLinks({ profile }) {
  const hasLinks = links.some(({ key }) => profile[key]);
  return <section className="rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6"><h2 className="text-lg font-bold text-[#F3EFE6]">Social links</h2>{hasLinks ? <div className="mt-4 grid gap-2 sm:grid-cols-3">{links.map(({ key, label, mark }) => profile[key] ? <a key={key} href={profile[key]} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/10 px-3 py-3 text-sm font-semibold text-[#DCE5E0] transition hover:-translate-y-0.5 hover:border-[#7F9C91]/50 hover:text-[#C7A66A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3EFE6]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7F9C91]/15 text-xs font-black text-[#C7A66A]">{mark}</span>{label}</a> : <div key={key} className="flex items-center gap-3 rounded-xl border border-dashed border-white/[0.08] px-3 py-3 text-sm text-[#74847E]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] text-xs">{mark}</span>{label} not added</div>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-black/10 p-4 text-sm italic text-[#74847E]">Add GitHub, LinkedIn, or a portfolio link to make it easier for people to explore your work.</div>}</section>;
}

export default SocialLinks;
