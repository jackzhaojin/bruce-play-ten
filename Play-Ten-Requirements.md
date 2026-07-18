# PLAY TEN — Business Requirements Document

*The Card Game of Golf… plus TEN!*

**Status:** Requirements Capture (NOT a PRD yet)
**Version:** 0.1 — First Draft for Review
**Designed by:** (Son) — Lead Game Designer
**Captured with:** Dad + Claude
**Date:** ____________________

---

## How To Use This Document

This is **not** the final game design. This is a list of everything the designer (you!) told us so far, written down so nothing gets forgotten.

**Your job when reviewing:**
1. Read each section.
2. If something is **right**, leave it alone (or put a ✓ next to it).
3. If something is **wrong**, cross it out and write the fix.
4. Look at the **❓ Open Questions** boxes — those are things we still need you to decide.
5. Tomorrow, we turn this into a real PRD and start building.

---

## 1. Game Overview

**Play Ten** is a card game inspired by *Play Nine* (the card game of golf). Where Play Nine has **nine** holes, Play Ten has **ten rounds**. The lowest total score after all ten rounds wins.

### The Big Idea (the theme!)

The original **Play Nine** is like **putt-putt golf** (mini golf) — in putt-putt, there's just **one hole** to aim at.

**Play Ten** is like the **Top Golf** game instead. In Top Golf, you don't aim at one little hole — there are **all kinds of targets** to hit!

That's why Play Ten has cards like **Any Target**, **No Targets**, **Out of Bounds**, and **Net Hazard** — because you're aiming at lots of different targets, not just one hole.

And it's called Play **Ten** because there are **ten holes**.

| Thing | Play Nine (the original) | Play Ten (our game) |
|-------|--------------------------|---------------------|
| Theme | Putt-putt golf (one hole) | **Top Golf (many targets)** |
| Rounds / Holes | 9 | **10** |
| Players | 2 to 6 | **2 to 5** |
| Grid | 2 rows × 4 columns (8 cards) | 2 rows × 4 columns (8 cards) |
| Goal | Lowest score wins | Lowest score wins |
| Special cards | Hole-in-One (-5) | Lots of new special cards (see below) |

**Format:** This is a **digital game** (app / video game), because it has a main menu, on-screen buttons, and auto-save.

---

## 2. Players

- The game supports **2 to 5 players**.
- The other players are the **computer** (the game plays against you).

---

## 3. Main Menu

When you open the game, the main menu has these buttons:

- **"2 Players"** button
- **"3 Players"** button
- **"4 Players"** button
- **"5 Players"** button
- **"Claude"** button

When you tap the **Claude** button, it opens the **Claude area**. Inside the Claude area there is a:

- **"PLAY TEN"** button — pressing this **brings you back to the main menu**.

---

## 4. Saving Your Progress

- If you **stop in the middle of a game or a hole (round)**, your progress is **saved automatically**.
- You can come back later and continue right where you left off.

---

## 5. The Cards

The deck has special bonus cards (negative points = good) and regular cards (positive points = bad). **Low score wins**, so negative cards are the cards you WANT.

### 5a. Special Bonus Cards (the rare, good ones)

| Card | Color/Name | Points | How many in the deck |
|------|-----------|--------|----------------------|
| White | White | **-20** | **1** (rarest! best card!) |
| Blue | Blue | **-15** | **1** |
| Brown | Brown | **-10** | **1** |
| Green | Green | **-9** | **1** |
| Yellow | Yellow | **-5** | **2** |
| Red | Red | **-1** | **4** |

**Design pattern the designer built in:** The better the card, the fewer there are. The single best card (White, -20) is one-of-a-kind. The weakest bonus card (Red, -1) has four copies.

### 5b. Regular Cards (0 through 15)

| Card Name | Points | How many in the deck |
|-----------|--------|----------------------|
| Any Target | **0** | 8 |
| Strike | **1** | 8 |
| Birdie | **2** | 8 |
| Fastball | **3** | 8 |
| Four | **4** | 8 |
| Five | **5** | 8 |
| Six | **6** | 8 |
| Seven | **7** | 8 |
| Eight | **8** | 8 |
| Nine | **9** | 8 |
| Ten | **10** | 8 |
| No Targets | **11** | 8 |
| Out of Bounds | **12** | 8 |
| Net Hazard | **13** | 8 |
| Game Over | **14** | 8 |
| Time Up | **15** | 8 |

**Theme note:** The card names mix golf words (Birdie, Out of Bounds) and other fun ideas (Strike, Fastball, Game Over). The highest card, **Time Up (15)**, is the worst one to be stuck with.

### 5c. What the Cards Mean (story meanings + art notes)

**Cards WITH story meanings:**
White, Blue, Green, Yellow, Red, Any Target, Strike, Birdie, Fastball, No Targets, Out of Bounds, Net Hazard, Game Over, and Time Up.

Story meanings captured so far:

- **Net Hazard (13)** = someone had to fall down the net.
- **Game Over (14)** = someone won the game.
- **Time Up (15)** = two hours are over.

**Cards WITHOUT story meanings — number cards 4 through 10.** These are just a picture of balls plus the point number:

| Card | Picture |
|------|---------|
| Four (4) | 4 **red** balls |
| Five (5) | 5 **orange** balls |
| Six (6) | 6 **yellow** balls |
| Seven (7) | 7 **green** balls |
| Eight (8) | 8 **blue** balls |
| Nine (9) | 9 **purple** balls |
| Ten (10) | 10 **pink** balls |

> **❓ Still to capture:** The story meanings for White, Blue, Green, Yellow, Red, Any Target, Strike, Birdie, Fastball, No Targets, and Out of Bounds (the designer says these have stories — we just need to write them down).
>
> **Note:** **Brown (-10)** was not mentioned in the story-meaning list — designer to confirm whether Brown has a story or is just a picture.

---

## 6. The Grid (Your Playing Area)

- Each player's cards are dealt in a **2 by 4 array** — **2 rows and 4 columns**, for **8 cards** total.
- This means there are **4 columns**, and each column is **2 cards tall**.

```
   Col1   Col2   Col3   Col4
   [ ? ]  [ ? ]  [ ? ]  [ ? ]   <- Row 1
   [ ? ]  [ ? ]  [ ? ]  [ ? ]   <- Row 2
```

---

## 7. Setup & Dealing

1. **Shuffle** all the cards together.
2. **Pick the dealer:** Each player touches the deck (draws a card). The player with the **lowest card deals**.
3. The dealer deals **8 cards face down** to each player in the 2×4 grid.
4. The **player after the dealer goes first** (the dealer does NOT go first).
   - *Example the designer gave:* If the **son** is dealing, then **Daddy goes first**, and the **son goes second**.

---

## 8. Starting a Round

- At the very beginning of each round, all **8 of your cards are face down**.
- You then **turn over any 2 cards** of your choice to start.

---

## 9. How a Turn Works

### 9a. Turn Order

- Before the game starts, **everyone turns over any two cards**.
- After that, players take their turns **one at a time, in order**.
- Player 1 → Player 2 → Player 3 (if there is one) → and so on.
- When the last player has taken their turn, it **goes back to Player 1** and around again.
  - *Example:* In a 2-player game, after Player 2 takes their turn, it goes back to Player 1.

### 9b. The Turn Itself

On your turn, you **take a card** from either the **draw deck** (face-down pile) or the **discard pile**. What you can do next **depends on which pile you took from**.

#### THE COMMITMENT RULE (very important!)

**You have to go with what you touch. You can't retake the card.**

- Once you touch a pile, that's the card you get.
- Once you touch a card in your grid, that's the card you must flip.
- If you flip a card, **it goes to the discard pile**.
- Then it's the next player's turn.

#### If you DRAW FROM THE DECK — you get 2 choices:

- **Choice A:** Flip the card you touch — replace it with your drawn card. (The card you flipped goes to the discard pile, good or bad.)
- **Choice B:** Discard the card you drew, and then turn over any face-down card.

#### If you TAKE FROM THE DISCARD PILE — you get 1 choice:

- You **must replace it** with a card in your grid — either a **face-up** card or a **face-down** card.
- You **cannot** just throw it away. If you take from the discard pile, you're committed to using it.

### 9c. Worked Example #1 — Drawing from the deck (from the designer)

1. **Player 1** flips over a **White card** and a **Blue card** to start. (Great start — that's -20 and -15!)
2. Player 1 **draws a 10**. That's a bad card, so they should **discard it**.
3. Because they discarded it, Player 1 gets to **flip over any card**. Say the new card is a **Nine**.
4. Now it's **Player 2's turn**.
5. After Player 2 goes, it's **Player 3's turn** — if there is a Player 3.
6. If there is **no Player 3**, it **goes back to Player 1**.

### 9d. Worked Example #2 — The commitment rule (from the designer)

1. **Player 1** draws the **Any Target** card.
2. Player 1 **touches a card** in their grid. **They must flip that one** — no changing their mind.
3. That card turns out to be a **Time Up** (15 points — ouch!).
4. The **Time Up goes to the discard pile**.
5. Now the **next player** can choose: take that Time Up from the discard pile, or draw from the deck.

### 9e. Worked Example #3 — Why you'd WANT a bad card (from the designer)

1. **Player 2** takes the **Time Up** from the discard pile.
2. Player 2 **already has a Time Up** face-up in their grid.
3. They place the new Time Up in the spot **underneath** it — same column.
4. Now that column has **Time Up + Time Up = they cancel out = 0 points!**

**Why this is smart:** Two Time Ups would normally be 15 + 15 = **30 points** (terrible!). But matched in a column, they're worth **ZERO**. This is the big strategy of the game — even the worst card is great if you can match it.

**Special "free flip" option:**
- If you have **fewer than 7 cards flipped over**, you can **draw a card from the face-down deck and discard it**, and then **flip over any one of your face-down cards** for free.

> **❓ Open Question #4:** When you place a card into a spot that had a **face-down** card in it, that face-down card gets flipped over and discarded — even if the new card creates a match. Correct?

---

## 10. Scoring & Bonus Combos

At the end of each round, you count up the points from your 8 cards. Special combinations give you **stroke bonuses** (negative points = good).

### 10a. Matching in a Column (2 cards tall)

- **Two matching cards in a column** → they **cancel out** for **0 strokes**.
  - **EXCEPTION:** The **Any Target** card does **NOT** cancel when matched. It always just stays worth its **0 points**.

### 10b. Yellow Combo

- **Two Yellow cards stacked in a column** → **-10 stroke bonus**.
  - *(There are only 2 yellow cards in the whole deck, so this is rare and special.)*

### 10c. Red Combos

- **Two Red cards in a column** → they **cancel out** AND give a **-2 stroke bonus**.
- **Four Red cards** → **-5 stroke bonus**.
  - *(There are exactly 4 red cards in the deck, so you'd need all of them.)*

### 10d. Four of a Kind

- **Four matching cards** → they **cancel out** AND give a **-5 stroke bonus**.
  - **Four "Any Target" cards DO count** for this bonus.
  - **No other target cards count** (No Targets, Out of Bounds, Net Hazard, Game Over, Time Up cannot earn this bonus).

### 10e. Three Pairs

- **Three pairs** → **-10 stroke bonus**.

### 10f. All Eight Matching

- **All 8 of your cards the same** → they **cancel out** for a **-20 stroke bonus** (the same value as the rare White card!).

> **❓ Open Question #6 — IMPORTANT (the "column" puzzle):**
> Your grid columns are only **2 cards tall**, so a single column can only hold 2 cards. But some bonus rules talk about **4 cards** (four reds, four matching). Four cards can't fit in one column.
>
> So when you say "four in a column," do you mean:
> - **(A)** four matching cards **anywhere in your grid** (not literally one column), OR
> - **(B)** the grid should actually be taller (like 4 rows) so a column can hold 4, OR
> - **(C)** something else?
>
> We need your decision so the bonuses make sense!

> **❓ Open Question #7:** For **"Three pairs"** (-10 bonus) — does this mean **three columns that each have a matching pair** (three separate matches in your grid)? Want to make sure we draw it right.

> **❓ Open Question #8:** For **"Two Red cards cancel out + -2 bonus"** — when they "cancel out," do their own points (-1 and -1) disappear, and then you ALSO get -2 on top? Or is the -2 just the two red cards adding together?

---

## 11. Ending a Round

### The "7 Cards" Warning
- When a player has **7 of their 8 cards flipped over**, the round is almost over.
- On screen there is a **Skip button** and an **End Game button**.

### The Skip Button
- **Skip a turn** means: **draw a card from the deck and discard it**, WITHOUT flipping any of your face-down cards.
- Your grid doesn't change at all. You just pass.

### The End Game Button
- If a player presses **End Game**, **it ends the round for EVERYONE**.
- All other players then get **one last turn**.
- After that, everyone flips over their remaining face-down cards and scores are counted.
- Then you **start the next hole**.
- **BUT** — if it was already the **10th hole**, the whole **game is over**.

### The "8 Cards" Ending
- The round also ends when a player has **all 8 cards flipped over**.
- When that happens, **everyone else gets one last turn**.
- Then all other players **flip over their remaining face-down cards** so all scores can be counted.

---

## 12. Winning the Game

- The game is **10 rounds (holes)** long.
- After all 10 holes, add up each player's total score.
- **Whoever has the lowest points at the end wins.** *(Just like golf!)*

---

## 13. Full List of Open Questions (for the designer to answer)

| # | Question | Your Answer |
|---|----------|-------------|
| 1 | Are other players real people, the computer, or either? | ✓ ANSWERED: The computer plays the other players. |
| 2 | What does the **PLAY TEN button** (in the Claude area) do? | ✓ ANSWERED: It brings you back to the main menu. |
| 3 | Do the other cards have story meanings too? | ✓ PARTLY ANSWERED: 4–10 are just ball pictures (no story). 11 cards still need their stories written down — see Section 5c. |
| 4 | When replacing a face-down card, does it get flipped and discarded even if the new card makes a match? | |
| 5 | "Touch it, flip it" — must you flip the card you touch, or can you change your mind? | ✓ ANSWERED: You go with what you touch. No retaking, no changing your mind. |
| 6 | The "column" puzzle — what does "four in a column" mean (grid only 2 tall)? | |
| 7 | "Three pairs" — three separate matching columns? | |
| 8 | "Two reds cancel + -2" — how exactly does that math work? | |
| 9 | What does the **End Game button** do? | ✓ ANSWERED: It ends the round for everyone. Others get one last turn, then you start the next hole (or the game is over if it was the 10th). |

---

## 14. Things We Have NOT Decided Yet (ideas for tomorrow)

- Card **artwork and colors** (what each card looks like).
- **Sounds and music.**
- What the screen looks like during a game (the **layout**).
- How the **computer players** make decisions (if there are any).
- **Scoreboard** screen between rounds.
- Any other special rules the designer wants to add!

---

*End of Requirements Capture v0.1. Reviewed by: ____________________ Date: __________*

*Notes / changes from the designer:*

<br><br><br><br>

---
