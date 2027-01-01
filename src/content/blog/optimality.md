---
title: "Optimality"
date: 2027-01-02
description: "Finding the best walk from Salesforce Tower to Caltrain, one difficulty level at a time, and why real life rarely lets you plan it."
tags: ["Optimization", "Decision Making", "Algorithms"]
---

You walk out of Salesforce Tower at Mission and Fremont and need a train at 4th and Townsend. Which way should you go? The honest answer changes every time the problem gets a little more real.

## The walk as a graph

SoMa is close to a perfect grid. Every corner is a node and every block is an edge. Heading to Caltrain, you only ever need two moves:

- **West:** toward 4th Street (Fremont → 1st → 2nd → 3rd → 4th), 4 blocks. "West" here means southwest on a real compass.
- **South:** toward Townsend (Mission → Howard → Folsom → Harrison → Bryant → Brannan → Townsend), 6 blocks. This is really southeast.

We round west blocks to 250 m, south blocks to 170 m and walking speed to 1.35 m/s. This is a teaching model, not a survey. Lights, hills and shady streets below are invented to make each problem harder.

## Level 1: a grid without lights

**Problem.** No lights, no hills, nothing to avoid. Find the shortest walk.

**Solution.** Any route that only goes west or south is optimal. Each is 4 × 250 + 6 × 170 = 2,020 m, or 24.9 minutes. There are C(10, 4) = **210 tied routes**.

The straight-line diagonal is not available, because buildings are in the way. If you want a tie-breaker, pick the route with one turn, which is easiest to remember.

![Level 1: three routes of equal length on the plain grid](/blog/optimality/level-1.png)

## Level 2: a grid with lights

**Problem.** Every corner has a light on a shared 60-second cycle: 30 seconds green westward, then 30 seconds green southward. All corners change together.

**Solution.** Do not choose a route. Choose a rule:

1. At each corner, cross whichever way is green.
2. If you have a choice, head in the direction with more blocks left.

One of your two directions is always green, so you never wait while you still have both. Waiting can only happen once you reach 4th Street or Townsend and have one move left. Rule 2 delays that moment.

Averaged over every departure second, this rule waits about **10 seconds** in total. Walking all the way west and then south waits about **27 seconds**. The lesson is to keep your options open.

![Level 2: a staircase route that follows green lights, with the risky edges marked](/blog/optimality/level-2.png)

## Level 3: a grid with async lights

**Problem.** Each corner now runs on its own clock, shifted by some offset. Assume you know every offset in advance.

**Solution.** The cost of a block now depends on when you reach it. This is a time-dependent shortest path, and Dijkstra's algorithm still solves it. Waiting is allowed and leaving a corner later never gets you to the next one sooner.

```text
T(v) = min over u→v of [ T(u) + wait(u→v, T(u)) + walk(u→v) ]
```

Here T(v) is the earliest time you can reach corner v. In our sample set of offsets:

| Route | Total time (min) |
| --- | --- |
| Optimal (Dijkstra) | 25.2 |
| All west, then all south | 26.2 |
| Worst of the 210 | 27.2 |

The simple "take the green" rule also found the optimum for these offsets. That is partly luck. Across 5,000 random sets it matched the optimum about half the time and lost 11 seconds on average.

![Level 3: optimal and worst routes with each corner's light offset](/blog/optimality/level-3.png)

## Level 4: async lights and inclines

**Problem.** Add a hill, loosely inspired by Rincon Hill, peaking at 30 m near 1st and Harrison. The heights are made up.

**Solution.** Keep the same algorithm and change the cost of each block. Walking speed falls on climbs and steep descents, which Tobler's hiking function captures. Sweat matters too, so we add 6 seconds of penalty per metre climbed.

```text
cost = wait + length / speed(slope) + 6 × metres climbed
```

The Level 3 winner now climbs 22 m and takes 26.2 minutes. The new best route skirts the hill, climbs nothing and takes **25.7 minutes**. The old optimum stopped being optimal as soon as the world gained one more detail.

![Level 4: the new route goes around the hill](/blog/optimality/level-4.png)

## Level 5: async lights, inclines and shady streets

**Problem.** Some blocks feel unsafe or unpleasant and you would rather skip them. The ones marked here are hypothetical and say nothing about real SoMa streets.

**Solution.** Now there are two goals, time and comfort, and no single number is automatically right. You have three choices:

- **Hard rule:** delete those blocks from the graph, then run Dijkstra.
- **Soft penalty:** add a price per shady block, such as 60 extra seconds.
- **Trade-off list:** find the fastest route for each number of shady blocks you will accept, then pick.

| Shady blocks accepted | Best time (min) |
| --- | --- |
| 0 | 26.2 |
| 2 or more | 25.7 |

Avoiding them all costs about 33 seconds. Accepting just one buys nothing. The math can show the price of comfort, but only you can decide whether to pay it.

![Level 5: routes with and without the shady blocks](/blog/optimality/level-5.png)

## Level 6: you do not know the light timings

**Problem.** Go back to flat streets. You see a light's colour and countdown only when you reach the corner.

**Solution.** A fixed route is no longer the right object. You need a **policy**: what to do for whatever you see. This is a Markov decision process, solved backwards from the station. At each corner you compare waiting against taking the other direction, using the expected time from there.

| Strategy | Average time spent at lights (s) |
| --- | --- |
| Route fixed at the Tower | 75 |
| Take the green at each corner | 22 |
| Best possible policy | 18 |
| Knowing all timings in advance (not achievable) | 11 |

The one-line street rule gets within 4 seconds of the best policy. Deciding at the corner beats planning at the Tower by nearly a minute.

## Level 7: you have a train to catch

**Problem.** Some blocks can be closed for construction, and you only find out when you get there. You care about catching the train, not about your average.

**Solution.** Maximise the chance of arriving in time. Take two illustrative routes. Route A always takes 26 minutes. Route B takes 23 minutes 80% of the time and 33 minutes otherwise, so it averages 25.

| Minutes until departure | Chance with A | Chance with B | Pick |
| --- | --- | --- | --- |
| 27 | 100% | 80% | A |
| 24 | 0% | 80% | B |

B has the better average, yet A is right when you have 27 minutes. "Optimal" depends on what you are trying to protect.

## In real life, the perfect plan never survives

Outside the model, a delivery truck blocks the crosswalk. A light is broken. A friend stops you on 2nd Street. It starts to rain. No route computed at the Tower can include what nobody knows yet.

So a plan that looks sub-optimal on paper often wins on the street. You head roughly southwest, take the green, skip the block that looks wrong right now and check the time. Each decision is rational with what you know at that moment. Herbert Simon called this kind of good-enough choosing *satisficing*.

This does not make planning useless. Know the neighbourhood, the hill and your train time before you leave. Then hold the route loosely. **Plan the rules, not the steps.**
