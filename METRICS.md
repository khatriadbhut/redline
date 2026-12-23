# Metrics

## North Star: qualified bills per week

A **qualified bill** still costs $10,000 or more a month at list price *after* our changes, and its owner saved or shared it.

It needs all three parts. Someone finished a bill, so the tool works. They kept it, so they believed it. And enough spend remains for Meterline to sell to. Counting all bills would reward traffic from hobby projects. Counting savings would rank our worst leads first, because the biggest savings leave the smallest bills.

Daily active users would be wrong here. People check an LLM bill when an invoice jumps or a model retires, a few times a year. Someone who comes back every day is confused.

## Three inputs that move it

1. **Completion: visits that reach a marked-up bill.** Target 25%. The form is the hard part. Split it by text box and by hand, because that shows whether the AI earns its place.
2. **Kept bills: finished bills that are saved or shared.** Target 20%. This is the trust measure. Someone who doesn't believe the numbers won't show them to a colleague.
3. **Loop: new bills started from each shared link.** Target 0.6. Below 1 the loop can't grow alone, but at 0.6 every 10 bills we earn bring about 15 more over time (0.6 + 0.36 + 0.22 ...).

## What I'd instrument first

Five events, stored in our own Postgres with no cookies: `description_sent` (with the outcome), `bill_viewed` (with spend before and after, in bands), `field_corrected` (which guess was changed), `link_made`, and `lead_saved`.

`field_corrected` is the one I want most. If people change our token guess on most lines, the typical values are wrong, and so is every bill where nobody bothered to fix them.

None of these are built yet. Today the database can already answer two questions: how many reports were shared or saved, and what they cost after our changes.

## What would change the direction

- **Under 1% of bills qualify after 500 bills.** Then the visitors are too small for Meterline, whatever the traffic. I'd stop promoting the tool widely and use it only inside sales calls, on a prospect's own numbers.
- **Completion under 10% after 1,000 visits.** Then describing a workload is too much to ask. I'd put usage-file upload first and move the text box behind it.
- **Fewer than 1 in 10 people who switch keep the new model a month later** (asked by email). Then our tiers are wrong, and nothing else matters until they're fixed.
