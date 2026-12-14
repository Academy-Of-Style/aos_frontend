import Link from 'next/link'

export default function RequestAccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-semibold">Request access</h1>
        <p>Ask an AOS team founder to invite you to the workspace.</p>
        <Link className="underline underline-offset-4" href="/sign-in">
          Back to sign in
        </Link>
      </section>
    </main>
  )
}
