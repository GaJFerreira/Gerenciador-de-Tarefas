function App() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#111318] text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.13),transparent_68%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-8 sm:px-10">
        <header className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
            >
              <path
                d="M8 5h10a2 2 0 0 1 2 2v12H6V7a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M9 3v4m6-4v4M6 10h14M9 14h3m-3 3h6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-slate-100">
              Gerenciador
            </p>
            <p className="text-xs text-slate-500">Planejamento diário</p>
          </div>
        </header>

        <section className="my-auto max-w-2xl py-20">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-400">
            <span className="size-1.5 rounded-full bg-blue-400" />
            Seu espaço de planejamento
          </p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
            Organize seu dia, uma tarefa de cada vez.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-400 sm:text-lg">
            Um lugar simples para planejar o que importa e acompanhar cada
            compromisso no seu ritmo.
          </p>
        </section>

        <footer className="border-t border-white/5 pt-5 text-xs text-slate-600">
          Gerenciador de Tarefas
        </footer>
      </div>
    </main>
  )
}

export default App
