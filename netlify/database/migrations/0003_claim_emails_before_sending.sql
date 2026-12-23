-- "sending" marks an email one request has taken on, so a second request doesn't send it again.
ALTER TABLE leads DROP CONSTRAINT leads_email_status_check;
ALTER TABLE leads ADD CONSTRAINT leads_email_status_check
  CHECK (email_status IN ('pending', 'sending', 'sent', 'failed', 'off'));
