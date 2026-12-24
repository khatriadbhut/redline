import type { Metadata } from "next";
import { Basis } from "@/components/Basis";
import { Footer, Page } from "@/components/Chrome";
import { DENSE_TOKENIZER_FACTOR, THINKING_ALLOWANCE } from "@/lib/engine/cost";
import { METERLINE_DISCOUNT, MIN_SWITCH_DOLLARS, MIN_SWITCH_SHARE } from "@/lib/engine/optimise";
import { EASY_SHARE, MISROUTED } from "@/lib/engine/routing";
import { count, percent, tokenPrice } from "@/lib/format";
import { MODELS, PRICES_CHECKED_ON } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import { FRONTIER_INDEX, TASK_RULES, taskScore, TIER_LABELS, tierFor, type Tier } from "@/lib/tiers";
import { SIZES } from "@/lib/sizes";
import { TASK_LABELS, TASKS } from "@/lib/workload";

export const metadata: Metadata = {
  title: "How it works",
  description: "Every price, quality tier and assumption behind an Overkill bill, with links to the sources.",
};

const current = MODELS.filter((m) => m.status === "current");
const TIERS: Tier[] = [3, 2, 1];

export default function MethodPage() {
  return (
    <Page>
      <div className="method">
      <section>
        <h1>How the sums are done</h1>
        <p>
          Everything on a bill is worked out by ordinary code from the prices and scores on this page. An AI model only reads the text box.
          The four steps always run in this order.
        </p>
        <ol>
          <li>
            <strong>Cheaper model.</strong> We keep the models whose tier meets what you asked for, price your traffic on each, and take the
            cheapest. It has to save at least {percent(MIN_SWITCH_SHARE)} and ${MIN_SWITCH_DOLLARS} a month, because switching costs you
            time. This goes first because it sets the price every later step is a share of.
          </li>
          <li>
            <strong>Routing.</strong> We assume a share of requests is easy enough for a model one tier down: {percent(EASY_SHARE.chat)} for
            chat, {percent(EASY_SHARE.code)} for code, {percent(EASY_SHARE.agentic)} for agents. The starting point is{" "}
            <a href="https://lmsys.org/blog/2024-07-01-routellm/">RouteLLM</a>, which kept 95% of GPT-4&rsquo;s quality on a hard test while
            sending 46% of questions to a weaker model. {percent(MISROUTED)} of those requests are charged twice, for the ones the router
            gets wrong. On jobs that must stay frontier we show this but don&rsquo;t count it.
          </li>
          <li>
            <strong>Batch.</strong> The share of work that can wait gets the provider&rsquo;s real discount. DeepSeek has no batch API, so
            that work moves to its off-peak hours. Together gives chat models no discount, so it saves nothing there.
          </li>
          <li>
            <strong>Caching.</strong> This goes last because it&rsquo;s the only estimate. We work out how often a request arrives before
            the cache expires, from your volume and the provider&rsquo;s cache lifetime, and charge for writes as well as reads. A request
            gets the batch price or the cached price, whichever is lower, and never both.
          </li>
        </ol>
        <p>
          Meterline&rsquo;s {percent(METERLINE_DISCOUNT)} is an assumption set by the assignment. It applies to what&rsquo;s left, and is
          never part of the savings.
        </p>
        <h2>Where we lean against ourselves</h2>
        <ul>
          <li>Newer Claude models split the same text into more tokens, so moving to one multiplies your tokens by {DENSE_TOKENIZER_FACTOR}.</li>
          <li>Leaving a model that doesn&rsquo;t think, like GPT-4o, adds {count(THINKING_ALLOWANCE)} output tokens to every request, or to every task for an agent.</li>
          <li>Gemini cache writes use the higher rate that starts on 12 January 2027.</li>
        </ul>
        <h2>When you don&rsquo;t give a size</h2>
        <p>
          We fill in what has been measured elsewhere, mark it as a guess, and show the bill as a range. An agent reads its work again at every
          step, so one task can read as much as fifty chats.
        </p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Sizes we assume">
          <table>
            <thead><tr><th scope="col">Kind of work</th><th scope="col" className="num">Reads</th><th scope="col" className="num">Writes</th><th scope="col" className="num">Steps</th><th scope="col">Where it comes from</th></tr></thead>
            <tbody>
              {TASKS.map((task) => (
                <tr key={task}>
                  <th scope="row">{TASK_LABELS[task]}</th>
                  <td className="num">{count(SIZES[task].inputTokens)}</td>
                  <td className="num">{count(SIZES[task].outputTokens)}</td>
                  <td className="num">{SIZES[task].low.steps ? `${SIZES[task].low.steps} to ${SIZES[task].high.steps}` : SIZES[task].steps}</td>
                  <td><Basis task={task} intro="" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2>What it doesn&rsquo;t cover</h2>
        <ul>
          <li>Tool fees, images, audio, fine-tuned models, and prices you&rsquo;ve negotiated.</li>
          <li>Speed, uptime, and where your data is processed. DeepSeek&rsquo;s own API may not suit you for that last reason.</li>
          <li>Caching with a different prefix for each customer. We assume one prefix shared by the whole job.</li>
        </ul>
      </section>

      <section aria-labelledby="tiers-title">
        <div>
          <h2 id="tiers-title">Quality tiers</h2>
          <p>
            A model&rsquo;s tier comes from one published score per task. Frontier also needs {FRONTIER_INDEX} or more on the{" "}
            <a href="https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index">Artificial Analysis Intelligence Index</a>.
            Scores are taken at medium effort, or the lowest published.
          </p>
        </div>
        {TASKS.map((task) => {
          const rule = TASK_RULES[task];
          return (
            <div key={task}>
              <h3>{TASK_LABELS[task]}</h3>
              <p>{rule.why} Measured by <a href={rule.metricUrl}>{rule.metricName}</a>.</p>
              <div className="scroll" tabIndex={0} role="region" aria-label={`Tiers for ${TASK_LABELS[task].toLowerCase()}`}>
                <table>
                  <thead><tr><th scope="col">Tier</th><th scope="col">Models, best score first</th></tr></thead>
                  <tbody>
                    {TIERS.map((tier) => {
                      const models = current.filter((m) => tierFor(m, task) === tier).sort((a, b) => (taskScore(b, task) ?? 0) - (taskScore(a, task) ?? 0));
                      return (
                        <tr key={tier}>
                          <th scope="row">{TIER_LABELS[tier]}</th>
                          <td>{models.length ? models.map((m, i) => <span key={m.id}>{i > 0 && ", "}<a href={m.benchmarks?.url}>{m.name}</a></span>) : "None"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="prices-title">
        <div>
          <h2 id="prices-title">Prices</h2>
          <p>Dollars per million tokens, read from each provider&rsquo;s page on {PRICES_CHECKED_ON}. The model name links to the page.</p>
        </div>
        <div className="scroll" tabIndex={0} role="region" aria-label="Price table">
          <table>
            <thead>
              <tr>
                <th scope="col">Model</th><th scope="col">Sold by</th>
                <th scope="col" className="num">In</th><th scope="col" className="num">Out</th>
                <th scope="col" className="num">Cache write</th><th scope="col" className="num">Cache read</th><th scope="col" className="num">Can wait, in / out</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id}>
                  <th scope="row"><a href={m.priceUrl}>{m.name}</a></th>
                  <td>{PROVIDERS[m.provider].name}</td>
                  <td className="num">{tokenPrice(m.prices.input)}</td>
                  <td className="num">{tokenPrice(m.prices.output)}</td>
                  <td className="num">{tokenPrice(m.prices.cacheWrite)}</td>
                  <td className="num">{tokenPrice(m.prices.cachedInput)}</td>
                  <td className="num">{m.deferredPrices ? `${tokenPrice(m.deferredPrices.input)} / ${tokenPrice(m.deferredPrices.output)}` : "none"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
      </section>
      </div>
      <Footer />
    </Page>
  );
}
