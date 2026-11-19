import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-screen max-w-[1200px] flex-col justify-center px-4 md:px-6"
    >
      <p className="font-mono text-xs tracking-widest text-accent uppercase">Error 404</p>
      <h1 className="mt-4 text-4xl font-bold md:text-6xl">Page not found</h1>
      <p className="mt-4 text-muted">The page you are looking for does not exist or has moved.</p>
      <Link
        to="/"
        className="mt-8 w-fit rounded-[var(--radius-control)] bg-accent px-5 py-3 font-medium text-white"
      >
        Back to home
      </Link>
    </main>
  )
}
