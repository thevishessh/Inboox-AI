import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
      <h1 className="text-3xl font-bold mb-3">Page not found</h1>
      <p className="text-foreground/60 mb-8">The page you were looking for doesn&rsquo;t exist or has moved.</p>
      <Link href="/" className="bg-primary text-accent-ink px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity">
        Go to the home page
      </Link>
    </main>
  );
}
