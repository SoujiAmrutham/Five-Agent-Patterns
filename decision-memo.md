# Decision Memo: Customer Support Ticket Routing

## Problem

A company receives customer support requests by email. Staff spend time
reading each request and sending it to the right team. Delays in routing
can slow responses and leave customers waiting.

## Recommendation

Use a **workflow**: a defined sequence of steps, rather than an AI agent
that independently decides what actions to take.

The workflow will use AI to classify each request as billing, technical
support, or other. It will then send the ticket to the appropriate queue.
Unclear or low-confidence classifications will go to a human reviewer.
The AI will not send replies or change customer accounts.

## Justification

- **Complexity:** The task has a small number of known categories, so
  fixed routing rules are easier to manage than an autonomous agent.
- **Cost:** One classification call per ticket should cost less than
  multiple agent calls; actual costs must be measured during the pilot.
- **Reliability:** Human review for uncertain cases reduces the chance
  of tickets reaching the wrong team.
- **Latency:** A single classification step should be fast. Human review
  may add time for unclear tickets.
- **Scalability:** The workflow can process tickets concurrently, subject
  to system capacity and model rate limits.
- **Operational risk:** The AI cannot issue refunds or alter accounts.
  Limit access to customer data, avoid sending unnecessary personal
  information to the model, and log routing decisions for review.

## Architecture

Use the **routing pattern**: receive the ticket, classify it, and send
it to the matching queue. If the classification is unclear, send it to
a human instead. This pattern fits because each category has a known
destination and does not require independent decision-making.

## Success Metrics

Measure these during a four-week pilot against the current manual process:

- **Routing accuracy:** At least 95% of a reviewed sample reaches the
  correct team.
- **Routing time:** Reduce median time from receipt to assignment by 50%.
- **Human review rate:** Track the percentage of tickets sent for review;
  investigate if it exceeds 20%.
- **Cost:** Track average processing cost per ticket and compare it with
  the estimated cost of manual routing.
- **Risk:** Track privacy incidents and incorrectly routed urgent tickets;
  investigate each incident.