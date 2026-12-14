"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Your current plan.",
    features: ["50 replies a month", "Four reply tones", "Saved reply history", "Email templates"],
    cta: "Start drafting",
    available: true,
  },
  {
    name: "Pro",
    price: "$19",
    description: "Best for busy professionals.",
    features: ["Unlimited AI generations", "Priority support", "All tones & custom tones", "History tracking"],
    cta: "Coming soon",
    available: false,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For large teams and organizations.",
    features: ["Custom AI training", "Dedicated account manager", "API access", "SSO & Security"],
    cta: "Coming soon",
    available: false,
  },
];

export default function PricingPage() {
  return (
    <div className="max-w-6xl mx-auto py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
        <p className="text-foreground/50">Choose the plan that fits your needs.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={cn(
              "bg-surface border p-8 rounded-3xl flex flex-col relative overflow-hidden",
              plan.available ? "border-primary ring-2 ring-primary/20" : "border-border"
            )}
          >
            
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <div className="flex items-baseline space-x-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                {plan.price !== "Custom" && <span className="text-foreground/40">/month</span>}
              </div>
              <p className="text-foreground/60 text-sm mt-4">{plan.description}</p>
            </div>

            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center space-x-3 text-sm text-foreground/80">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {plan.available ? (
              <Link href="/dashboard" className="w-full py-4 rounded-xl font-bold transition-colors flex items-center justify-center bg-primary text-accent-ink hover:opacity-90">
                {plan.cta}
              </Link>
            ) : (
              <button type="button" disabled className={cn("w-full py-4 rounded-xl font-bold flex items-center justify-center bg-surface-light border border-border text-foreground/50 cursor-not-allowed")}>
                {plan.cta}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
