export default function HowItWorks() {
  const steps = [
    {
      title: "Paste Email",
      description: "Simply copy and paste the email you need to respond to into our smart input field.",
    },
    {
      title: "Select Tone",
      description: "Choose from a variety of preset moods or describe your custom intent to guide the AI.",
    },
    {
      title: "Generate Reply",
      description: "Review the perfectly drafted response and hit send. It’s really that simple.",
    },
  ];

  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <h2>How it works</h2>
        <p className="steps__lead">Three steps to inbox zero.</p>

        <ol className="steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
