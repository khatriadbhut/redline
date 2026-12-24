# Unit economics

Every number marked * is my assumption. The rest is arithmetic.

## The catch

Overkill makes Meterline's market smaller. The example on the home page falls from $3,575 to $288 a month. Meterline's price for what's left is $230, and it would keep about $43 of that. That lead isn't worth a phone call, though it "saves" $3,287.

**So leads are ranked by the bill that remains, not by the saving.** A qualified lead has $10,000 or more a month left at list price after our changes. A code agent on a frontier model is like that: 1.5 million requests a month with 12,000 tokens in goes from $198,000 to $25,560 in Redline, and still needs a supplier.

## What a customer is worth

| | |
|---|---|
| Average qualified customer, at list price* | $15,000 a month |
| Meterline charges 20% less (set by the brief) | $12,000 a month, **$144,000 a year** |
| Meterline buys at 35% below list* | $9,750 a month |
| Gross profit | $2,250 a month, 18.75%, **$27,000 a year** |
| Customer stays two years* | **$54,000** |

The margin is thin, so the purchase price matters most. At 30% below list instead of 35%, gross profit drops to $18,000 a year, a third less.

## Cost per customer, by channel

Time is priced at $60 an hour*. Selling adds $180 a call* (three hours), or $900 a customer when one call in five closes.

| Channel | Hours* | Customers* | Cost each | With selling |
|---|---|---|---|---|
| Hand-made bills | 60 | 1.0 | $3,600 | $4,500 |
| Model-retirement pages | 30 | 0.8 | $2,250 | $3,150 |
| Communities and the data post | 25 | 0.35 | $4,286 | $5,186 |
| Downgrade Index | 40 | 2.0 | $1,200 | $2,100 |

Even the dearest pays back in under three months of gross profit.

## Conversion needed

Per 1,000 reports:

| Step | Rate* | Count |
|---|---|---|
| Reports | | 1,000 |
| Qualified, $10,000 or more left | 4% | 40 |
| Call booked | 20% of those | 8 |
| Customer | 20% of calls | **1.6** |

That earns 1.6 x $27,000 = **$43,200** gross profit in the first year.

It costs about $12,000: $1,300 to run the tool for four months, $9,300 of the time above, and $1,440 of selling. Break-even is $12,000 / $27,000 = 0.45 customers per 1,000 reports, or **one customer for every 2,250 reports**. The plan assumes one in 625, so it can be 3.6 times too hopeful and still break even.

Running the tool costs about $320 a month: at most $60 of LLM calls (the $2 daily cap), $20 of hosting*, and four hours keeping prices right*. The people cost is the real one.

## $1M ARR in 18 months

$1,000,000 / $144,000 = **7 customers**. Working backwards:

- 7 customers need 35 calls
- 35 calls need 175 qualified reports
- 175 qualified reports need 4,375 reports, about **243 a month**
- At 25% completion that is 17,500 visits, about **970 a month**

What would have to be true:

1. **4% of reports have $10,000 left.** This is the weakest guess. If it is 1%, we need 970 reports a month and the plan fails on traffic. It's the first thing to measure.
2. Meterline really buys at 35% below list. At 20% it earns nothing.
3. Prices stop falling so fast. A customer who commits to $15,000 a month and sees list prices halve wants out of the contract.
4. Customers sign within three months, so those won by month 15 count.

$1M of ARR here is $187,500 of gross profit a year. That pays for one good engineer, not a company. The tool is worth building because it is cheap, and because the gateway data behind the Downgrade Index gets better with every customer.
