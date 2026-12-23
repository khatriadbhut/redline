-- The monthly saving last told to this person, so one price change sends one email.
ALTER TABLE leads ADD COLUMN last_savings numeric;
