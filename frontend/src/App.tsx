import { useEffect, useState, type FormEvent } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { getApiProfile, type ApiProfile } from './services/api'
import { firebaseAuth, firebaseConfigured } from './services/firebase'

type AuthMode = 'sign-in' | 'sign-up'

function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : ''

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui uma conta.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos.'
    case 'auth/invalid-email':
      return 'Informe um endereço de e-mail válido.'
    case 'auth/weak-password':
      return 'Escolha uma senha mais forte.'
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente novamente.'
    default:
      return 'Não foi possível concluir a solicitação. Tente novamente.'
  }
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [apiProfile, setApiProfile] = useState<ApiProfile | null>(null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    if (!firebaseAuth) {
      setAuthLoading(false)
      return
    }

    return onAuthStateChanged(
      firebaseAuth,
      (authenticatedUser) => {
        setUser(authenticatedUser)
        setAuthLoading(false)
      },
      () => {
        setError('Não foi possível restaurar sua sessão do Firebase.')
        setAuthLoading(false)
      },
    )
  }, [])

  useEffect(() => {
    if (!user) {
      setApiProfile(null)
      setApiError('')
      return
    }

    let cancelled = false
    setApiError('')

    void getApiProfile(user)
      .then((profile) => {
        if (!cancelled) setApiProfile(profile)
      })
      .catch((requestError: unknown) => {
        if (!cancelled) {
          setApiError(
            requestError instanceof Error
              ? requestError.message
              : 'Não foi possível validar a sessão na API.',
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firebaseAuth) return

    setError('')
    setNotice('')

    try {
      const normalizedEmail = email.trim()

      if (mode === 'sign-up') {
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          password,
        )
        await sendEmailVerification(credential.user)
        setNotice('Conta criada. Enviamos um link para verificar seu e-mail.')
      } else {
        await signInWithEmailAndPassword(firebaseAuth, normalizedEmail, password)
      }
    } catch (authError: unknown) {
      setError(getAuthErrorMessage(authError))
    }
  }

  async function handlePasswordReset() {
    if (!firebaseAuth) return
    setError('')
    setNotice('')

    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim())
      setNotice('Se houver uma conta com esse e-mail, enviaremos o link de recuperação.')
    } catch (authError: unknown) {
      setError(getAuthErrorMessage(authError))
    }
  }

  async function handleResendVerification() {
    if (!user) return
    setError('')
    setNotice('')

    try {
      await sendEmailVerification(user)
      setNotice('Enviamos outro link de verificação para seu e-mail.')
    } catch (authError: unknown) {
      setError(getAuthErrorMessage(authError))
    }
  }

  async function handleRefreshVerification() {
    if (!user || !firebaseAuth) return
    setError('')

    try {
      await reload(user)
      setUser(firebaseAuth.currentUser)
    } catch (authError: unknown) {
      setError(getAuthErrorMessage(authError))
    }
  }

  async function handleSignOut() {
    if (!firebaseAuth) return
    setError('')
    await signOut(firebaseAuth)
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#111318] text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.13),transparent_68%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-8 sm:px-10">
        <header className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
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
            <p className="text-sm font-semibold tracking-wide text-slate-100">Gerenciador</p>
            <p className="text-xs text-slate-500">Planejamento diário</p>
          </div>
        </header>

        <section className="my-auto grid w-full gap-12 py-14 lg:grid-cols-[1fr_400px] lg:items-center">
          <div className="max-w-xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-400">
              <span className="size-1.5 rounded-full bg-blue-400" />
              Seu espaço de planejamento
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
              Organize seu dia, uma tarefa de cada vez.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-400 sm:text-lg">
              Entre ou crie sua conta para começar a planejar seus compromissos.
            </p>
          </div>

          <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
            {authLoading ? (
              <p className="py-12 text-center text-sm text-slate-400">Restaurando sua sessão...</p>
            ) : user ? (
              <div>
                <p className="text-sm text-slate-400">Sessão Firebase ativa</p>
                <h2 className="mt-2 break-all text-xl font-semibold text-white">{user.email}</h2>

                {!user.emailVerified && (
                  <div className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-100">
                    <p>Confirme seu endereço de e-mail para concluir o cadastro.</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button className="text-amber-200 underline underline-offset-4" onClick={handleResendVerification}>
                        Reenviar link
                      </button>
                      <button className="text-amber-200 underline underline-offset-4" onClick={handleRefreshVerification}>
                        Já confirmei
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-5 rounded-xl border border-white/5 bg-black/20 p-4" aria-live="polite">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Acesso à API</p>
                  {apiProfile ? (
                    <p className="mt-2 text-sm text-emerald-300">Token validado para {apiProfile.email ?? apiProfile.uid}</p>
                  ) : apiError ? (
                    <p className="mt-2 text-sm text-rose-300">{apiError}</p>
                  ) : (
                    <p className="mt-2 text-sm text-slate-400">Validando token...</p>
                  )}
                </div>

                {notice && <p className="mt-4 text-sm text-emerald-300" role="status">{notice}</p>}
                {error && <p className="mt-4 text-sm text-rose-300" role="alert">{error}</p>}

                <button
                  className="mt-6 w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/5"
                  onClick={handleSignOut}
                >
                  Sair da conta
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-white">
                    {mode === 'sign-up' ? 'Crie sua conta' : 'Entre na sua conta'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {mode === 'sign-up' ? 'Use seu e-mail para começar.' : 'Acesse seu planejamento pessoal.'}
                  </p>
                </div>

                {!firebaseConfigured && (
                  <p className="mb-5 rounded-xl border border-amber-300/20 bg-amber-300/5 p-3 text-sm text-amber-100" role="status">
                    Configure as variáveis do app Web em <code>frontend/.env.local</code> para habilitar o Firebase.
                  </p>
                )}

                {error && <p className="mb-4 text-sm text-rose-300" role="alert">{error}</p>}
                {notice && <p className="mb-4 text-sm text-emerald-300" role="status">{notice}</p>}

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <label className="block space-y-2 text-sm text-slate-300">
                    <span>E-mail</span>
                    <input
                      autoComplete="email"
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-400/10"
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="voce@exemplo.com"
                      required
                      type="email"
                      value={email}
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-slate-300">
                    <span>Senha</span>
                    <input
                      autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-400/10"
                      minLength={6}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Pelo menos 6 caracteres"
                      required
                      type="password"
                      value={password}
                    />
                  </label>

                  <button
                    className="w-full rounded-xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!firebaseAuth}
                    type="submit"
                  >
                    {mode === 'sign-up' ? 'Criar conta' : 'Entrar'}
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <button
                    className="text-slate-400 transition hover:text-white"
                    onClick={() => {
                      setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')
                      setError('')
                      setNotice('')
                    }}
                    type="button"
                  >
                    {mode === 'sign-up' ? 'Já tem conta? Entrar' : 'Criar uma conta'}
                  </button>
                  {mode === 'sign-in' && (
                    <button className="text-blue-300 transition hover:text-blue-200" onClick={handlePasswordReset} type="button">
                      Esqueci a senha
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </section>

        <footer className="border-t border-white/5 pt-5 text-xs text-slate-600">
          Gerenciador de Tarefas
        </footer>
      </div>
    </main>
  )
}

export default App
