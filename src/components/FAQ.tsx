"use client";

// FAQ — accordion-style, no library needed. Pure React state.
import { useState } from "react";

type FAQItem = {
  question: string;
  answer: string;
};

const faqs: FAQItem[] = [
  {
    question: "Who are these plans for?",
    answer:
      "Anyone who wants to train with purpose. Whether you're trying to build strength, improve your athleticism, lose weight, or just get more consistent — these plans are built to meet you where you are. They work for beginners and for people who already train regularly.",
  },
  {
    question: "Do I need gym equipment?",
    answer:
      "The gym plan is designed for a standard gym environment with access to weights, machines, and a pull-up bar. The core circuit in the training plan can be done at home with zero equipment. If you're purchasing the diet plan only, no equipment is needed.",
  },
  {
    question: "How do I receive the plan after buying?",
    answer:
      "After your Stripe payment is confirmed, you'll be redirected to a download page with your PDF. You'll also receive a receipt email from Stripe. The plan is yours to keep — download it once and use it forever.",
  },
  {
    question: "Is the diet plan personalized to me?",
    answer:
      "The diet plan is a structured template built around solid nutritional principles and the macros that work for most active people. It's not custom-calculated for your exact stats, but it includes clear guidance on how to adjust calories and portions based on your size and goals.",
  },
  {
    question: "Can beginners use these plans?",
    answer:
      "Yes. The training plan includes exercise explanations and a progression structure that makes it manageable for beginners. You don't need to be an athlete to start — you just need to be willing to put in the work consistently.",
  },
  {
    question: "What if I have more questions before buying?",
    answer:
      "Reach out via the contact email in the footer. I read every message and will get back to you as soon as I can.",
  },
];

export default function FAQ() {
  // Track which FAQ item is currently open (-1 means none)
  const [openIndex, setOpenIndex] = useState<number>(-1);

  function toggle(index: number) {
    setOpenIndex(openIndex === index ? -1 : index);
  }

  return (
    <section id="faq" className="bg-black section-padding">
      <div className="container-max mx-auto max-w-3xl">
        {/* Section header */}
        <p className="text-accent font-bold uppercase tracking-widest text-sm mb-3">
          FAQ
        </p>
        <h2 className="section-title">Common Questions</h2>
        <p className="section-subtitle">
          Still not sure? Here&apos;s what most people ask before buying.
        </p>

        {/* Accordion list */}
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className={`border rounded-xl overflow-hidden transition-colors duration-200 ${
                  isOpen ? "border-accent" : "border-zinc-800"
                }`}
              >
                {/* Question button */}
                <button
                  onClick={() => toggle(index)}
                  className="w-full flex items-center justify-between text-left px-6 py-5 bg-zinc-900 hover:bg-zinc-800 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="text-white font-semibold pr-4">
                    {faq.question}
                  </span>
                  {/* +/– icon */}
                  <span
                    className={`text-accent text-2xl flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>

                {/* Answer — shown when open */}
                {isOpen && (
                  <div className="bg-zinc-950 px-6 py-5 border-t border-zinc-800">
                    <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
