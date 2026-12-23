import type { Metadata } from "next";
import { Page } from "@/components/Chrome";
import { Describe } from "@/components/start/Describe";

export const metadata: Metadata = { title: "Describe your usage" };

export default function StartPage() {
  return (
    <Page>
      <Describe />
    </Page>
  );
}
