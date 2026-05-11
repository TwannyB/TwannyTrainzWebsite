// Pricing — three cards linked to Stripe Payment Links.
// TO UPDATE: Replace the placeholder URLs in the `plans` array below with your real Stripe Payment Links.
// You can find them in your Stripe Dashboard → Payment Links.

const plans = [
  {
    name: "Fueling With Twanny",
    subtitle: "Diet Plan",
    price: "$14.99",
    description:
      "A practical nutrition plan built around real food and real results. No fad diets — just what works.",
    features: [
      "Full weekly meal plan",
      "Macro breakdown per day",
      "Grocery list included",
      "Tips for eating around training",
      "PDF download format",
    ],
    // ⬇️ REPLACE THIS with your real Stripe Payment Link for the Diet Plan
    stripeLink: "https://buy.stripe.com/7sY28tcrH5gE1EDfg1gUM01",
    featured: false,
  },
  {
    name: "Training With Twanny",
    subtitle: "Gym & Core Plan",
    price: "$29.99",
    description:
      "A complete gym and core training program built for athletic development and real strength gains.",
    features: [
      "Full weekly gym program",
      "Core training circuit",
      "Exercise demonstrations",
      "Progressive overload structure",
      "Warm-up & cool-down routines",
      "PDF download format",
    ],
    // ⬇️ REPLACE THIS with your real Stripe Payment Link for the Training Plan
    stripeLink: "https://buy.stripe.com/9B68wR0IZ10ocjhc3PgUM00",
    featured: false,
  },
  {
    name: "Training With Twanny",
    subtitle: "DELUXE BUNDLE",
    price: "$39.99",
    description:
      "Everything you need in one package — gym training, core work, and full nutrition. Best value.",
    features: [
      "Full weekly gym program",
      "Core training circuit",
      "Full weekly meal plan",
      "Macro breakdown per day",
      "Grocery list included",
      "Exercise demonstrations",
      "Progressive overload structure",
      "PDF download format",
    ],
    // ⬇️ REPLACE THIS with your real Stripe Payment Link for the Deluxe Bundle
    stripeLink: "https://buy.stripe.com/8x200l63j24sdnl1pbgUM02",
    featured: true, // This card gets the highlighted "Best Value" treatment
  },
];

export default function Pricing() {
  return (
    <section id="plans" className="bg-black section-padding">
      <div className="container-max mx-auto">
        {/* Section header */}
        <p className="text-accent font-bold uppercase tracking-widest text-sm mb-3">
          Plans & Pricing
        </p>
        <h2 className="section-title">Pick Your Plan. Start Today.</h2>
        <p className="section-subtitle">
          One-time purchase. No subscription. Delivered as a PDF you keep forever.
        </p>

        {/* Pricing cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name + plan.subtitle}
              className={`
                relative flex flex-col rounded-2xl border p-8 transition-transform duration-200 hover:-translate-y-1
                ${
                  plan.featured
                    ? "border-accent bg-zinc-900 shadow-lg shadow-accent/20"
                    : "border-zinc-800 bg-zinc-950"
                }
              `}
            >
              {/* "Best Value" badge for the featured card */}
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-accent text-white text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">
                    Best Value
                  </span>
                </div>
              )}

              {/* Plan name + subtitle */}
              <div className="mb-6">
                <p className="text-accent text-xs font-bold uppercase tracking-widest mb-1">
                  {plan.subtitle}
                </p>
                <h3 className="text-white text-xl font-extrabold">{plan.name}</h3>
              </div>

              {/* Price */}
              <div className="mb-4">
                <span className="text-5xl font-black text-white">{plan.price}</span>
                <span className="text-gray-500 ml-2 text-sm">one-time</span>
              </div>

              {/* Short description */}
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                {plan.description}
              </p>

              {/* Feature list */}
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    {/* Checkmark icon */}
                    <span className="text-accent mt-0.5 flex-shrink-0">✓</span>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Buy Now button — links to Stripe Payment Link */}
              <a
                href={plan.stripeLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  w-full text-center font-bold py-3 px-6 rounded-lg transition-colors duration-200
                  ${
                    plan.featured
                      ? "bg-accent hover:bg-accent-dark text-white"
                      : "border-2 border-zinc-600 hover:border-accent hover:text-accent text-white"
                  }
                `}
              >
                Buy Now — {plan.price}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
