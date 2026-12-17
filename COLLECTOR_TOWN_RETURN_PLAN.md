# Collector Town: a reason to come back

Built on branch `claude/town-return` (see "How it was built" at the end). Written with the `gamification` skill (Firzus/agent-skills), which asks for the objective and behaviours before any mechanic, and an ethics check before building.

## The idea in one paragraph

Collector Town comes back to life when something real has changed. When you return, the buildings with news since your last visit have their windows lit. The Card Shop has new slabs, Market Hall has a mover that crossed 5%, and the Lodge shows your Card Hunt's progress. Alongside that, each visitor carries a **Collector's logbook**: eight stamps, each earned by doing something that makes you a better buyer, like checking a cert or comparing grades on the ladder. Nothing is earned just for walking in, nothing expires and nothing can be bought.

## 1. Objective

More collectors return within 30 days **and take a real step**: open a listing, check a cert, or send a Card Hunt brief.

Metric: share of Town visitors who come back within 30 days and do one of those three things. Time in the Town is not the goal.

## 2. Behaviours and what blocks them (B = MAP)

| Behaviour | Blocker | Answer |
|---|---|---|
| Come back after the first visit | Prompt: nothing tells them something changed | Lit windows for real changes since last visit |
| Check a cert before buying | Ability: people don't know it exists | Logbook stamp that walks them to it once |
| Understand what a grade is worth | Motivation and ability | Stamp for using the grade ladder; the ladder already explains itself |
| Send a Card Hunt brief | Motivation: unsure it's worth A$99 | Stamp for reading the sample report first; the Lodge shows a hunt's progress after sending |
| Buy a slab | Not something to gamify | No stamp or reward is tied to spending |

## 3. Players

- **High-ticket collectors (A$500 to A$20,000)**: already motivated, and they care about accuracy and trust. Rewards would cheapen it (overjustification), so they get informational feedback only.
- **First-time buyers with a budget**: low confidence. They need competence: what grades mean, how to verify a cert, what a fair price is.
- **Younger Pokémon fans**: likely in the audience. That rules out anything tied to spending, chance or pressure.

## 4. Loops

- **Short loop**: walk into a building → see what's new or do one useful thing → the logbook stamps it with a one-line note on why it matters → the next suggestion points to a different building.
- **Long loop**: first visit (onboarding stamps: walk the town, open a slab) → competence stamps (cert check, ladder, sample report, Market board) → endgame: the logbook is complete and the Lodge offers a free 10-minute "what should I collect next" question by message. That's a one-off thank-you they don't know about in advance, which avoids the reward trap.
- **After the novelty wears off** (month three): the logbook is done, so lit windows carry the return visits. They only light up for real events, so they never go stale or nag.

## 5. Mechanics kept, and why

| Mechanic | Need it serves | Rules |
|---|---|---|
| Lit windows for news since last visit | Competence and curiosity (informational) | Real data only: new listings, drops, movers past a threshold, hunt status. Nothing lit when nothing changed |
| Collector's logbook (8 stamps) | Competence | Each stamp is a buying skill, not a visit. Fixed set, no infinite badges. Progress shown honestly, nothing pre-filled |
| Card Hunt progress in the Lodge | Relatedness and trust | Brief received → researching → report sent. Needs the brief flow to record a status (phase 2) |
| One unannounced thank-you on completion | Relatedness | Not advertised up front, so it doesn't turn learning into a chore |

**Cut on purpose:** points, leaderboards, streaks, countdowns, "only 1 left", discounts for stamps and mystery rewards. The redesign spec already says the site isn't gamified with timers or urgency, and these would all fail the ethics check below.

The eight stamps: walk the town · open a slab's back label · check a cert · compare grades on the ladder · read the sample report · read the Market board · set up a Card Hunt brief (sending it is optional) · visit the Collector Club.

## 6. Ethics check

- **Alignment**: every stamp makes a collector safer or better informed, which is also what DKsKards wants. Pass.
- **Black-hat dose**: no loss, scarcity or FOMO anywhere. Pass.
- **Minors**: no spending link, no chance-based rewards, and no account or personal data (the logbook lives in localStorage). Pass.
- **Would we use it ourselves?** Lit windows are just a better "what's new". Pass.

## 7. Build and measure (later)

1. Store the last-visit time and logbook stamps in localStorage (`dksKardsTown`), with no server involved. Compare against `config.json` for lit windows.
2. Add a logbook panel to the Town HUD, plus the stamp hook on the existing pages (cert check, ladder, report table, mover links).
3. Measure the 30-day return-and-act rate before and after, with privacy-friendly analytics or the Card Hunt brief count. If it doesn't move, remove the logbook rather than adding rewards.

## How it was built

- `logbook.js`: the eight stamps, `localStorage` key `dksKardsTown` (stamps, what was seen last visit, a sent brief) and this visit's news in `sessionStorage`, so a refresh doesn't clear it.
- Lit windows: the Card Shop shows new listings, Market Hall shows tracked cards newly at a 30-day move of 5% or more, and the Collector Club shows new upcoming drops. The Lodge lights up 48 hours after a Card Hunt brief opened the email link. Entering a building shows what's new and turns its windows off for that visit. The building list says the same in text.
- Stamps: walk the town and visit the Club in the town; read a back label (card page Back tab, or "Turn it over"); compare grades (ladder chips); check a cert; read the sample report (on screen); read the Market board (page load); set up a Card Hunt brief (a valid brief). Outside the town, stamps only count once someone has opened the town, and each one shows a short note.
- The thank-you note only appears once all eight are stamped.
- First visit: nothing is lit, because there's nothing to compare with yet.
