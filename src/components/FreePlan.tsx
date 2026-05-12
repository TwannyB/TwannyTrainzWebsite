"use client";

// FreePlan — collects name + email, posts to /api/subscribe,
// then shows a success or error message based on the real server response.

import { useState, FormEvent } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

export default function FreePlan() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState("submitting");
    setErrorMessage("");

    try {
      // POST to the server-side API route we created at src/app/api/subscribe/route.ts
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        // The server returned a 4xx or 5xx — show the error message it sent back
        setErrorMessage(data.error ?? "Something went wrong. Please try again.");
        setFormState("error");
        return;
      }

      // All good — show the success state
      setFormState("success");
    } catch {
      // Network error (e.g. user is offline)
      setErrorMessage("Could not connect. Check your internet and try again.");
      setFormState("error");
    }
  }

  return (
    <section id="free-plan" className="bg-zinc-950 section-padding">
      <div className="container-max mx-auto max-w-2xl text-center">
        {/* Section label */}
        <p className="text-accent font-bold uppercase tracking-widest text-sm mb-3">
          Free Resource
        </p>
        <h2 className="section-title">Get the Free Core Training Plan</h2>
        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
          Drop your name and email below. I&apos;ll send you a free core training
          plan — no purchase required, no spam.
        </p>

        {formState === "success" ? (
          // Success state — shown after a real successful API response
          <div className="bg-zinc-900 border border-accent rounded-2xl p-10 text-center">
            <span className="text-4xl block mb-4" aria-hidden="true">🎉</span>
            <h3 className="text-white text-2xl font-extrabold mb-2">
              You&apos;re in!
            </h3>
            <p className="text-gray-400">
              Thanks, {name}! Check your inbox — the free core plan is on its way.
            </p>
          </div>
        ) : (
          // Form — shown while idle, submitting, or after an error
          <form
            onSubmit={handleSubmit}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 sm:p-10 space-y-5 text-left"
          >
            {/* Name field */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-gray-300 mb-1.5"
              >
                First Name
              </label>
              <input
                id="name"
                type="text"
                required
                placeholder="Antoine"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            {/* Email field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            {/* Error message — text comes from the API so it's specific and helpful */}
            {formState === "error" && (
              <p className="text-red-400 text-sm">
                {errorMessage}
              </p>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={formState === "submitting"}
              className="btn-primary w-full text-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {formState === "submitting" ? "Sending..." : "Send Me the Free Plan"}
            </button>

            <p className="text-gray-600 text-xs text-center">
              No spam. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
