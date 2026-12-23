import type { Metadata } from "next";
import { Page } from "@/components/Chrome";
import { Review } from "@/components/review/Review";

export const metadata: Metadata = { title: "Check the details", robots: { index: false } };

export default function ReviewPage() {
  return (
    <Page>
      <Review />
    </Page>
  );
}
