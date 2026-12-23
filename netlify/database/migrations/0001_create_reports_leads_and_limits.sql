-- A shared report. Holds the workload and the numbers, never who made it.
CREATE TABLE reports (
  slug        text PRIMARY KEY,
  lines       jsonb NOT NULL,
  result      jsonb NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- People who left an email. Kept apart from reports so the public page can't leak it.
CREATE TABLE leads (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind          text NOT NULL CHECK (kind IN ('report', 'price_alert')),
  email         text NOT NULL,
  report_slug   text NOT NULL REFERENCES reports (slug),
  company       text,
  role          text,
  spend_band    text,
  wants_call    boolean NOT NULL DEFAULT false,
  email_status  text NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'failed', 'off')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, kind, report_slug)
);

-- Fixed-window counters. The key holds a salted hash of the IP address, never the address.
CREATE TABLE rate_limits (
  key           text NOT NULL,
  window_start  timestamptz NOT NULL,
  hits          integer NOT NULL DEFAULT 1,
  PRIMARY KEY (key, window_start)
);
CREATE INDEX rate_limits_window_start ON rate_limits (window_start);

-- LLM spend per UTC day, in millionths of a dollar.
CREATE TABLE llm_spend (
  day     date PRIMARY KEY,
  micros  bigint NOT NULL DEFAULT 0 CHECK (micros >= 0)
);
