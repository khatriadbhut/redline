import Link from "next/link";
import { Page } from "@/components/Chrome";

export default function NotFound() {
  return (
    <Page>
      <div className="step">
        <h1>Nothing here</h1>
        <p className="lede">If someone sent you a link to a bill, check that all of it was copied.</p>
        <div className="go"><Link className="button" href="/start">Check my own bill</Link></div>
      </div>
    </Page>
  );
}
