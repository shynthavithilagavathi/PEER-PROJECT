function SkillsList({ skills }) {
  return <section className="rounded-2xl border border-white/[0.07] bg-[#182526] p-5 sm:p-6"><div className="flex items-center gap-2"><h2 className="text-lg font-bold text-[#F3EFE6]">Skills</h2><span title="Add the tools and strengths you are comfortable using." className="cursor-help text-xs text-[#AAB7B2]">ⓘ</span></div>{skills.length ? <div className="mt-4 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="rounded-full border border-[#7F9C91]/25 bg-[#7F9C91]/10 px-3 py-1.5 text-sm font-medium text-[#C7DDD4]">{skill}</span>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-black/10 p-4 text-sm italic leading-6 text-[#74847E]">No skills added yet. Start with technologies you have learned or are currently exploring.</div>}</section>;
}

export default SkillsList;
