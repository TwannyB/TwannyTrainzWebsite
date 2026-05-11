// About — personal, trustworthy, not corporate. Tell visitors who you are.
export default function About() {
  const pillars = [
    {
      icon: "⚡",
      title: "Athletic Training",
      body: "Every plan is built around movements that actually improve performance — not just aesthetics.",
    },
    {
      icon: "🎯",
      title: "Core Strength",
      body: "A strong core is the foundation of every sprint, every lift, and every athletic movement.",
    },
    {
      icon: "🔁",
      title: "Consistency",
      body: "Results come from showing up. The plans are designed to be sustainable, not just intense.",
    },
    {
      icon: "🥗",
      title: "Real Nutrition",
      body: "Fueling right is half the battle. The diet plan is practical — food you can actually eat.",
    },
  ];

  return (
    <section id="about" className="bg-zinc-950 section-padding">
      <div className="container-max mx-auto">
        {/* Section label */}
        <p className="text-accent font-bold uppercase tracking-widest text-sm mb-3">
          About
        </p>

        <h2 className="section-title">
          Training Built From the Track, Not a Template.
        </h2>

        <p className="text-gray-400 text-lg max-w-3xl mb-6">
          I&apos;m Antoine. I compete as a sprinter and I&apos;ve spent years figuring out
          what actually works — for speed, for strength, and for keeping your
          body feeling good while pushing hard.
        </p>

        <p className="text-gray-400 text-lg max-w-3xl mb-14">
          These plans aren&apos;t copied from a textbook. They come from real
          training sessions, real meals, and real results. Whether you want to
          get leaner, build a stronger core, or improve your athletic foundation,
          there&apos;s a plan here for you.
        </p>

        {/* Four pillars grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-accent transition-colors duration-200"
            >
              <span className="text-3xl block mb-3" aria-hidden="true">
                {pillar.icon}
              </span>
              <h3 className="text-white font-bold text-lg mb-2">{pillar.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
