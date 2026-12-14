import Link from "next/link";
import { Briefcase, Smile, Rocket, Scissors } from "lucide-react";

const tones = [
  { label: "Professional", icon: Briefcase },
  { label: "Friendly", icon: Smile },
  { label: "Urgent", icon: Rocket },
  { label: "Concise", icon: Scissors },
];

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__photo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- a local library photograph, credited in the footer */}
        <img
          src="/photos/fog-valley.jpg"
          alt=""
          width={1920}
          height={1254}
          fetchPriority="high"
        />
      </div>
      <div className="hero__scrim" />

      <div className="container hero__grid">
        <div>
          <h1>Write Perfect Email Replies in Seconds</h1>
          <p className="lead">AI-powered replies for any situation, in the tone you choose.</p>
          <div className="hero__actions">
            <Link href="/signup" className="btn">
              Get Started for Free
            </Link>
            <Link href="#how-it-works" className="btn btn--on-fog">
              How it works
            </Link>
          </div>
        </div>

        {/* The product's one job, built; a capture of the dashboard replaces it via data-slot */}
        <figure
          className="glass reply m-0"
          data-slot="hero"
          data-alt="The Inboox AI dashboard with an incoming email pasted and its drafted reply"
        >
          <div className="reply__head">
            <span className="reply__title">Project proposal timeline</span>
            <span className="reply__meta">Drafted reply</span>
          </div>
          <div className="reply__part">
            <span className="reply__label">Incoming email</span>
            <p className="reply__body">
              Hi there, we&rsquo;ve been reviewing the latest project proposal and we&rsquo;re concerned about the timeline. Can we push the deadline by two weeks?
            </p>
          </div>
          <div className="tones" aria-label="Tone">
            {tones.map((t, i) => (
              <span key={t.label} className="tone" aria-current={i === 0 ? "true" : undefined}>
                <t.icon className="w-4 h-4" aria-hidden="true" />
                {t.label}
              </span>
            ))}
          </div>
          <div className="reply__part reply__part--out">
            <span className="reply__label">AI suggested reply</span>
            <p className="reply__body">
              Subject: Project Proposal Timeline Update
              <br />
              <br />
              Dear Client, thank you for sharing your concerns. Adjusting the deadline by two weeks is feasible&hellip;
            </p>
          </div>
          <figcaption className="visually-hidden">An incoming email and the reply Inboox AI drafts for it in a professional tone</figcaption>
        </figure>
      </div>
    </section>
  );
}
