import Link from "next/link";
import { Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";

const plans = [
  { name: "Free", price: "$0", features: ["50 replies a month", "Four reply tones", "Saved reply history", "Email templates"], popular: true },
  { name: "Pro", price: "$19", features: ["Unlimited AI generations", "Priority support", "All tones & custom tones", "History tracking"], soon: true },
  { name: "Enterprise", price: "Custom", features: ["Custom AI training", "Dedicated account manager", "API access", "SSO & Security"], soon: true },
];

export default function Home() {
  return (
    <main className="marketing min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />

      {/* Pricing Section */}
      <section id="pricing" className="section--l">
        <div className="container">
          <h2>Simple, Transparent Pricing</h2>
          <p className="text-muted mt-3">Choose the plan that fits your needs.</p>

          <div className="plans">
            {plans.map((plan) => (
              <div key={plan.name} className={plan.popular ? "plan plan--pro" : "plan"}>
                <h3 className="plan__name">{plan.name}</h3>
                <div className="plan__price">
                  {plan.price}
                  {plan.price !== "Custom" && <span className="plan__per">/mo</span>}
                </div>
                <ul>
                  {plan.features.map((f) => (
                    <li key={f}>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {plan.soon ? (
                  <span className="btn btn--ghost" aria-disabled="true">Coming soon</span>
                ) : (
                  <Link href="/signup" className="btn">Get started free</Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="close">
        <div className="container close__row">
          <h2 className="max-w-[18ch]">Ready to Master Your Inbox?</h2>
          <Link href="/signup" className="btn">
            Start Your Free Trial
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
