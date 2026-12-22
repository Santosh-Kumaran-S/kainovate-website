import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-start justify-center bg-grey px-5 md:px-[6vw]">
      <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.28em]">Error 404</p>
      <h1 className="max-w-3xl font-serif text-[clamp(2.4rem,6vw,5rem)] leading-[1.02]">This page hasn&apos;t been built yet.</h1>
      <p className="mt-6 max-w-lg text-lg">The page you were looking for doesn&apos;t exist, or has moved.</p>
      <Link href="/" className="mt-10 border-b border-graphite pb-1 text-[11px] font-medium uppercase tracking-[0.22em] hover:text-blue">
        Back to the workspace →
      </Link>
    </main>
  );
}
