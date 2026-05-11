// page.tsx — the single page that assembles all sections in order.
// To add or reorder sections, just move the components below.

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Pricing from "@/components/Pricing";
import FreePlan from "@/components/FreePlan";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      {/* Fixed navigation bar — sits above everything */}
      <Navbar />

      {/* Main content — each section has its own id for anchor link scrolling */}
      <main className="pt-16"> {/* pt-16 offsets the fixed navbar height */}
        <Hero />
        <About />
        <Pricing />
        <FreePlan />
        <FAQ />
      </main>

      <Footer />
    </>
  );
}
