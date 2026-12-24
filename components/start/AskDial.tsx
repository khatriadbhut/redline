"use client";

import { useDeferredValue, useMemo } from "react";
import { glimpse } from "@/lib/intake/simple";
import { PartsDial } from "../PartsDial";
import { useDraft } from "../useDraft";

/** The dial as a question. Its three parts fill in as the text says them. */
export function AskDial() {
  const description = useDeferredValue(useDraft().description);
  const known = useMemo(() => glimpse(description), [description]);
  return (
    <PartsDial
      parts={[
        { ask: "What it does", got: known.what },
        { ask: "Which AI", got: known.ai },
        { ask: "How often", got: known.often },
      ]}
    />
  );
}
