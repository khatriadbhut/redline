import Link from "next/link";

export default function NotFound() {
  return (
    <section className="block prose">
      <h1 className="page-title">We can&rsquo;t find that page</h1>
      <p>If someone sent you a report link, check that all of it was copied.</p>
      <p><Link className="button" href="/">Mark up your own bill</Link></p>
    </section>
  );
}
