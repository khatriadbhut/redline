import { Bill } from "@/components/bill/Bill";
import { Describe } from "@/components/editor/Describe";
import { Editor } from "@/components/editor/Editor";
import { optimiseBill } from "@/lib/engine/optimise";
import { FAQ } from "@/lib/faq";
import { SAMPLE_LINES } from "@/lib/sample";

export default function Home() {
  const sample = optimiseBill(SAMPLE_LINES);
  return (
    <>
      <section className="block hero">
        <div>
          <h1>Your LLM bill, marked up in red</h1>
          <p className="lede">
            Tell us which models you run and how much. We cross out what you&rsquo;re overpaying, write in the cheaper price, and show the
            sums.
          </p>
          <Describe />
        </div>
        <figure>
          <Bill result={sample} compact marking />
          <figcaption className="sample-note">An example bill. The company is made up, the prices are real.</figcaption>
        </figure>
      </section>
      <Editor />
      <section className="block faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Fair questions</h2>
        <dl>
          {FAQ.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
