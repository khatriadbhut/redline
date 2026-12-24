import Link from "next/link";
import { Footer, Page } from "@/components/Chrome";
import { Compare } from "@/components/Compare";
import { Dial, DialLabels } from "@/components/Dial";
import { Split } from "@/components/Split";
import { Describe } from "@/components/start/Describe";
import { optimiseBill } from "@/lib/engine/optimise";
import { FAQ } from "@/lib/faq";
import { count, dollars, money } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { demoJobs, SAMPLE_LINES } from "@/lib/sample";
import { cheaperBy } from "@/lib/words";

const BAND = 108;

export default function Home() {
  const sample = optimiseBill(SAMPLE_LINES);
  const was = dollars(sample.currentMonthly);
  const needed = dollars(sample.optimisedMonthly);
  const extra = dollars(sample.monthlySavings);
  const share = sample.optimisedMonthly / sample.currentMonthly;
  const [bot] = sample.lines;
  const jobs = demoJobs();
  const most = Math.max(...jobs.map((j) => j.currentCost));

  return (
    <Page>
      <section className="hero">
        <Dial share={share} band={BAND}>
          <DialLabels needed={needed} extra={`${extra} of overkill`} share={share} band={BAND} />
        </Dial>
        <div className="hero-words">
          <h1>Your AI bill should stop on the 3rd</h1>
          <p>Is your AI stronger than the job needs? Tell us what you use it for, and see what it should cost.</p>
          <Describe />
        </div>
        <p className="hero-note">
          Example: three AI features for {was} a month.<span className="hero-sum"> {needed} is enough.</span>
        </p>
      </section>

      <section className="band">
        <h2>Same work,<br />{cheaperBy(bot.currentCost, bot.optimisedCost)}</h2>
        <div>
          <p className="lede">A support bot answering {count(bot.line.requestsPerMonth)} chats a month.</p>
          <Compare row={bot} job="Support bot" />
        </div>
      </section>

      <section className="band">
        <h2>Small jobs don’t need a genius</h2>
        <div>
          <p className="lede">AI charges for every word it reads and writes, and strong AI charges the most. <b className="key">Black</b> is what each job needs. <b className="key extra">Orange</b> is extra.</p>
          <ul className="jobs">
            {jobs.map((j) => (
              <li key={j.tab}>
                <span className="job-name">{j.sentence}</span>
                <span className="job-price">{money(j.optimisedCost)}{j.optimisedCost < j.currentCost && <small> was {money(j.currentCost)}</small>}</span>
                <span className="job-how">
                  {j.modelId === j.recommendedModelId ? `Already right on ${getModel(j.modelId).name}` : `${getModel(j.recommendedModelId).name} instead of ${getModel(j.modelId).name}`}
                </span>
                <Split was={j.currentCost} now={j.optimisedCost} most={most} />
              </li>
            ))}
          </ul>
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

      <section className="finale">
        <h2>What should yours be?</h2>
        <Link className="button" href="/start">Check my bill</Link>
      </section>
      <Footer />
    </Page>
  );
}
