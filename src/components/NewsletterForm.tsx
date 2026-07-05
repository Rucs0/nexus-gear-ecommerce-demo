import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import type { SubscribeRequestBody, SubscribeResponse } from "../../api/subscribe";

// Its own component (rather than inline in Home.tsx) so the email/subscribed
// state re-renders only this form on every keystroke, not the entire
// landing page.
function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email } satisfies SubscribeRequestBody),
      });

      const result = (await response.json()) as SubscribeResponse;

      if (!response.ok || !result.success) {
        setError(result.success ? "Something went wrong. Please try again." : result.error);
        return;
      }

      setSubscribed(true);
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-600/20 via-slate-900 to-violet-600/20 px-6 py-10 text-center sm:px-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial-[at_50%_0%] from-indigo-400/20 via-transparent to-transparent"
      />

      <div className="relative">
        <h2 className="text-2xl font-bold text-white">Get 10% off your first order</h2>
        <p className="mx-auto mt-3 max-w-md text-slate-400">
          Join the list for early access to new drops and subscriber-only
          deals. No spam, unsubscribe anytime.
        </p>

        {/*
          aria-live lives on this wrapper, not on the success <p> itself —
          the region needs to already exist in the DOM before the content
          inside it changes, or some screen readers miss the announcement
          entirely. Without it, the form->confirmation swap was a silent
          DOM change with no auditory feedback that subscribing worked.
        */}
        <div aria-live="polite" className="mt-8">
          {subscribed ? (
            <p className="text-base font-medium text-indigo-300">
              Thanks for subscribing! Check your inbox for your code.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-11 flex-1 border-slate-700 bg-slate-900/60 focus-visible:ring-indigo-400/50"
              />
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="h-11 shrink-0 rounded-lg px-6"
              >
                {isSubmitting ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          )}
          {error && (
            <p className="mt-3 text-sm font-medium text-red-400" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default NewsletterForm;
