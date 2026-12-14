import { Brain, Sliders, Zap } from "lucide-react";

const features = [
  {
    title: "Smart AI Replies",
    description: "Context-aware generation that understands the nuances of your threads instantly.",
    icon: Brain,
  },
  {
    title: "Tone Customization",
    description: "Switch between professional, friendly, or urgent tones with a single click to match your brand voice.",
    icon: Sliders,
  },
  {
    title: "Fast & Accurate",
    description: "Engineered for speed and precision, ensuring you never send a message you’ll regret.",
    icon: Zap,
  },
];

export default function Features() {
  return (
    <section id="features" className="section--l">
      <div className="container rows">
        <div>
          <h2>Master Your Communication</h2>
          <p className="text-muted mt-4 max-w-[34ch]">
            Our AI is designed to handle the heavy lifting, giving you more time to focus on what matters.
          </p>
        </div>

        <ul className="rows__list">
          {features.map((feature) => (
            <li key={feature.title} className="rows__item">
              <h3>
                <feature.icon className="rows__icon w-6 h-6" aria-hidden="true" />
                {feature.title}
              </h3>
              <p>{feature.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
