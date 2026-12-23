import Link from "next/link";
import { Footer, Page } from "@/components/Chrome";
import { Jobs } from "@/components/landing/Jobs";
import { Poster } from "@/components/Line";
import { optimiseBill } from "@/lib/engine/optimise";
import { FAQ } from "@/lib/faq";
import { dollars } from "@/lib/format";
import { MODELS } from "@/lib/pricing/models";
import { demoJobs, SAMPLE_LINES } from "@/lib/sample";

export default function Home() {
  const sample = optimiseBill(SAMPLE_LINES);
  const models = MODELS.filter((m) => m.status === "current").length;

  return (
    <Page>
      <section className="hero">
        <Poster was={dollars(sample.currentMonthly)} now={dollars(sample.optimisedMonthly)} caption="An example bill, per month" />
        <h1>See what your LLM bill should be</h1>
        <div className="hero-go">
          <p>Tell us which models you run. We find the cheaper setup that still does the job.</p>
          <Link className="button" href="/start">Check my bill</Link>
        </div>
      </section>

      <section className="band">
        <h2>Same work, lower price</h2>
        <Jobs jobs={demoJobs()} />
      </section>

      <section className="band claims">
        <div>
          <h2>Only models that pass</h2>
          <p>A cheaper model has to clear a public benchmark for your kind of work. <Link href="/method">See the scores</Link></p>
        </div>
        <div>
          <h2>Every price has a link</h2>
          <p>{models} models from seven providers, read off their own pages on 23 December 2026.</p>
        </div>
        <div>
          <h2>No email to see it</h2>
          <p>Your bill stays in your browser until you choose to share it.</p>
        </div>
      </section>

      <section className="band faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <div>
          {FAQ.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="finale">
        <div className="finale-line" aria-hidden="true" />
        <div className="finale-text">
          <h2>What should yours be?</h2>
          <Link className="button" href="/start">Check my bill</Link>
        </div>
      </section>
      <Footer />
    </Page>
  );
}
