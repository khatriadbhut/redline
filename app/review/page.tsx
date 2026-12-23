import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Chrome";
import { Review } from "@/components/review/Review";

export const metadata: Metadata = { title: "Check the details", robots: { index: false } };

export default function ReviewPage() {
  return (
    <Page action={<Link href="/start">Describe it again</Link>}>
      <Review />
    </Page>
  );
}
