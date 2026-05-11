"use client";

// Hero — the very first thing visitors see. Keep it bold and direct.
export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden"
    >
      {/* Decorative gradient glow — gives an athletic, energetic feel without photos */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-accent opacity-10 rounded-full blur-3xl" />
      </div>

      <div className="container-max section-padding text-center relative z-10">
        {/* Brand name — small label above the headline */}
        <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">
          Twanny Trainz
        </p>

        {/* Main headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
          Build Strength.
          <br />
          <span className="text-accent">Move Faster.</span>
          <br />
          Stay Disciplined.
        </h1>

        {/* Short personal intro */}
        <p className="text-gray-400 text-lg sm:text-xl max-w-xl mx-auto mb-10">
          I&apos;m Antoine — a competitive sprinter and fitness creator. My plans
          are built on real training, real food, and real consistency.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {/* Scrolls down to the pricing section */}
          <a href="#plans" className="btn-primary text-lg px-10 py-4">
            View Plans
          </a>
          {/* Scrolls down to the free core plan form */}
          <a href="#free-plan" className="btn-outline text-lg px-10 py-4">
            Get Free Core Plan
          </a>
        </div>
      </div>
    </section>
  );
}
