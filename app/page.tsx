import Link from "next/link";
import { Footer, Page } from "@/components/Chrome";
import { Field } from "@/components/landing/Field";
import { Quiz } from "@/components/landing/Quiz";
import { MonthDial } from "@/components/MonthDial";
import { Describe } from "@/components/start/Describe";
import { optimiseBill } from "@/lib/engine/optimise";
import { FAQ } from "@/lib/faq";
import { fieldFor } from "@/lib/field";
import { dollars } from "@/lib/format";
import { DEMO_JOBS, SAMPLE_LINES } from "@/lib/sample";
import { replies } from "@/lib/replies";

export default function Home() {
  const sample = optimiseBill(SAMPLE_LINES);
  const was = dollars(sample.currentMonthly);

  return (
    <Page>
      <section className="hero">
        <MonthDial monthly={sample.currentMonthly} needed={sample.optimisedMonthly} />
        <div className="hero-words">
          <h1>Your AI bill should stop on the 3rd</h1>
          <p>Is your AI stronger than the job needs? Tell us what it does.</p>
          <Describe />
        </div>
        <p className="hero-note">
          Shown: a {was} monthly bill. Move the needle.
        </p>
      </section>

      <Quiz replies={replies()} />
      <Field jobs={DEMO_JOBS.map(fieldFor)} />

      <section className="band" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <div className="faq">
          {FAQ.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="ask-again">
        <h2>What should yours be?</h2>
        <Link className="button" href="/start">Check my bill</Link>
      </section>

      <div className="finale">
        <Footer />
        {/* The name, too big for the page. Its last letter grows as you scroll, further than it needs to. */}
        <p className="giant" aria-hidden="true">Overkil<span>l</span></p>
      </div>
    </Page>
  );
}
