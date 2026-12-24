import { SIZES } from "@/lib/sizes";
import type { Task } from "@/lib/workload";

/** Where a guessed size comes from, with a link to each source. */
export function Basis({ task, intro = "Our guess comes from " }: { task: Task; intro?: string }) {
  const { basis } = SIZES[task];
  const own = !basis[0].url && basis[0].text.startsWith("Our own");
  return (
    <>
      {!own && intro}
      {basis.map(({ text, url }) => (url ? <a key={text} href={url} target="_blank" rel="noreferrer">{text}</a> : <span key={text}>{text}</span>))}
      {!basis.at(-1)?.text.endsWith(".") && "."}
    </>
  );
}
