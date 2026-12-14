import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <Link href="/" className="footer__sign no-underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          Inboox AI
        </Link>
        <p className="footer__line">Turn hours of email drafting into seconds.</p>

        <div className="footer__links">
          <Link href="#features" className="textlink">Features</Link>
          <Link href="#how-it-works" className="textlink">How it works</Link>
          <Link href="#pricing" className="textlink">Pricing</Link>
          <Link href="/privacy" className="textlink">Privacy Policy</Link>
          <Link href="/terms" className="textlink">Terms of Service</Link>
        </div>

        <div className="footer__base">
          <span>&copy; {new Date().getFullYear()} Inboox AI.</span>
          <span>
            Photograph:{" "}
            <a className="textlink whitespace-nowrap" href="https://commons.wikimedia.org/wiki/File:Vallee-brouillard.jpg">Thomas Bresson</a>
            {" "}(CC BY 3.0, Wikimedia Commons)
          </span>
        </div>
      </div>
    </footer>
  );
}
