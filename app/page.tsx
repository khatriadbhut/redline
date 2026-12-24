import { Footer, Page } from "@/components/Chrome";
import { Compare } from "@/components/Compare";
import { Dial, DialLabels } from "@/components/Dial";
import { Describe } from "@/components/start/Describe";
import { optimiseBill } from "@/lib/engine/optimise";
import { FAQ } from "@/lib/faq";
import { count, dollars } from "@/lib/format";
import { SAMPLE_LINES } from "@/lib/sample";
import { cheaperBy } from "@/lib/words";

const BAND = 92;

export default function Home() {
  const sample = optimiseBill(SAMPLE_LINES);
  const was = dollars(sample.currentMonthly);
  const needed = dollars(sample.optimisedMonthly);
  const extra = dollars(sample.monthlySavings);
  const share = sample.optimisedMonthly / sample.currentMonthly;
  const [bot] = sample.lines;

  return (
    <Page>
      <section className="hero">
        <Dial share={share} band={BAND}>
          <DialLabels needed={needed} extra={`${extra} is overkill`} share={share} band={BAND} />
        </Dial>
        <div className="hero-words">
          <h1>Your AI bill should stop on the 3rd</h1>
          <p>Is your AI stronger than the job needs? Tell us what it does.</p>
          <Describe />
        </div>
        <p className="hero-note">
          Shown: a {was} monthly bill.<span className="hero-sum"> {needed} is enough.</span>
        </p>
      </section>

      <section className="band">
        <h2>Same work,<br />{cheaperBy(bot.currentCost, bot.optimisedCost)}</h2>
        <div>
          <p className="lede">AI charges by the word, and strong AI charges more. Here are two that can answer the same {count(bot.line.requestsPerMonth)} support chats.</p>
          <Compare row={bot} job="Support bot" brief />
        </div>
      </section>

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

      <Footer />
    </Page>
  );
}
