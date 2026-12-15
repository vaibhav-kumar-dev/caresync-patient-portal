import { GithubMark } from '../illustrations/GithubMark'

export function Footer() {
  return (
    <footer className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-slate-900/[0.06] pt-6 pb-2 text-xs text-slate-500 sm:flex-row dark:border-white/5 dark:text-slate-400">
      <p><span className="font-display text-sm text-slate-700 italic dark:text-slate-200">CareSync</span> · fictional demo data only · not a medical device</p>
      <a
        href="https://github.com/vaibhav-kumar-dev"
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-1 font-semibold text-slate-600 hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
      >
        <GithubMark className="size-3.5" />
        Demo app by Vaibhav Kumar
      </a>
    </footer>
  )
}
