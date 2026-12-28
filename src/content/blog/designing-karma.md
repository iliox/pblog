---
title: "Designing Karma: a 2D game set in Himachal"
date: 2026-12-28
description: "How Karma came together: the story, characters, power-ups and difficulty, and building it in Godot with Claude."
tags: ["Game Dev", "Godot", "Claude", "Indie Games"]
---

Karma is a small pixel-art platformer. You jump from log to log across five places in Himachal, from Una to Tosh, dodging ghosts and flames and collecting karma on the way. Kritika Singhal and I did the design and story, and Claude wrote the code.

**[Play it in your browser](https://iliox.github.io/karma/)** (turn your phone sideways).

![The Karma title screen with both characters and a Himachal road sign](/blog/karma/menu.png)

## 1. Inspiration

I wanted a game that felt like it came from somewhere. So instead of a generic forest or castle, Karma borrows from Himachal: cornfields in Una, terraced paddy in Kangra, pine hills in Mandi, a river below the peaks in Kullu, and a snowy night in Tosh.

The details come from the same place. The characters wear Himachali caps, every chapter has a yellow roadside sign reading **0 KM**, the finish line is a plate of momos instead of a flag, and the villain is a ghost called **Pahadia**.

The mechanics are deliberately familiar. Run, jump and dash is a language every player already speaks, which left room to spend our effort on the place and the people.

## 2. Why story matters in an indie game

An indie game rarely wins on size or polish. What it can offer is a reason to care, and a point of view that is its own.

Without a story, Karma is "jump over things until you reach the end". With one, it is this:

> Rohan and Tara have lived at the edge of the cornfields in Una for seven summers. A man from the city offers to buy the field Dadi left them. One wants to sell. One doesn't. Words are said, and that night one of them packs a small bag and leaves for a friend's house, high in the mountains.

![Rohan and Tara arguing over the field](/blog/karma/story-argument.png)

The player decides who leaves. Choose Rohan and Tara wants to sell; choose Tara and it is the other way round. It is a small switch, but it puts you on a side before the first jump.

The story also gives the levels a direction. Each chapter is a step further from home and higher into the cold, so the rising difficulty *means* something. At the top, after your old friend Tashi opens the door, your partner arrives behind you, muddy to the knees: "You left your chai." The field stays unsold, and the two of you stay a week.

Three things we learned:

- **Keep it short.** A few lines per screen, and a **Skip story** button for people who just want to play.
- **Use ordinary objects.** Two cups of chai going cold says more than a paragraph about heartbreak.
- **Pay it off.** If you open with a fight, the ending has to answer it.

## 3. Designing the characters

The two leads are drawn on a tiny 32 × 32 grid, so each one has to read from a few shapes: a bright cap, a face and a block of colour. Each has a front-facing idle pose and three walking frames.

![Idle and walk frames for Rohan and Tara](/blog/karma/characters.png)

The walk started as two side views flipping back and forth. A third frame came later.

![The character selection screen](/blog/karma/choose.png)

Each character also has a friend waiting at the top of the mountain: the bearded man for Rohan, the woman for Tara.

![The two friends who play Tashi](/blog/karma/friends.png)

**Pahadia** is the opposite of the leads: pale, round, big-eyed, floating. It looks almost friendly, until it splits into copies of itself. Women working in the Una cornfields are there purely to make the world feel lived in.

## 4. Designing the props: powers and difficulty

![Orb, weed, sickle, karma coin, momos, ghost, flame, spiky grass, snowball and burnt log](/blog/karma/props.png)

| Prop | What it does | The trade-off |
| --- | --- | --- |
| Blue orb | 5 seconds of protection from hazards | Hangs over a gap and bobs up and down |
| Weed | 5 seconds of protection | The screen shakes and the colours shift |
| Sickle | Destroys a hazard ahead | One throw each, so pick your moment |
| Karma coin | Your score | The tempting ones sit over gaps and grass |
| Momos | Ends the chapter | You have to get there first |

Falling is the one thing no power can save you from.

The orbs took the most tuning. In early tests every jump picked them up, so they felt like free gifts. Shrinking the pickup area wasn't enough. Making them float up and down was: now you jump from near the edge, while the orb is low.

### The difficulty curve

Each new danger arrives in one chapter and stays for all the later ones, so players learn one thing at a time and then have to juggle them.

| Chapter | Place | What's new |
| --- | --- | --- |
| 1 | Una | Gaps, flames, spiky grass, Pahadia |
| 2 | Kangra | Logs that drift sideways or up and down |
| 3 | Mandi | Burnt logs: stay 1.2 seconds and you're done |
| 4 | Kullu | Snowballs rolling at you |
| 5 | Tosh | Snowballs more often, more burnt logs |

![Chapter 1 in Una](/blog/karma/ch1b.png)
*Una: a flame, a sickle and some weed.*

![Chapter 2 in Kangra](/blog/karma/ch2.png)
*Kangra: moving logs over the paddy fields.*

![Chapter 3 in Mandi](/blog/karma/ch3.png)
*Mandi: pine hills, and an orb just out of reach.*

![Chapter 4 in Kullu](/blog/karma/ch4.png)
*Kullu: river, peaks and trouble on the logs.*

![Chapter 5 in Tosh](/blog/karma/ch5b.png)
*Tosh: the final climb.*

Hard is only fun if it is fair, so there are checkpoints along the way, and your progress is saved on your device.

![The How to play screen with an icon for each rule](/blog/karma/rules.png)

## 5. Coding in Godot with Claude

The game is built in **Godot 4** with GDScript. I used **Claude Code**: I described what I wanted in plain English, attached art and sounds, and Claude wrote the code, tested it and deployed it.

Real requests looked like this:

> "add burnt log in level 3 - you cannot stay longer in this log, jump faster to other log"

> "do not put orbs straight, player has to jump to get orbs. make it hard to get orbs."

> "Make jump button bit big, it is hard to click in mobile screen."

What worked best was a short loop: ask for one thing, play it, say what felt wrong.

### A taste of the code

One button does two jobs. The first press jumps, and a second press in the air dashes. `_coyote` gives you a tenth of a second of grace after running off a log:

```gdscript
if Input.is_action_just_pressed("jump"):
    if _coyote > 0.0:
        velocity.y = jump_velocity
        _coyote = 0.0
        Audio.play("jump")
    elif _can_dash:
        _can_dash = false
        _dash_left = dash_time
        Audio.play("dash")
```

### Testing with a robot player

To check that new levels could be finished at all, Claude ran an automated player through them with the shield always on. It once fell in chapter 5: a sinking log was stealing height from the jump, and the fix was one line. A robot can prove a gap is crossable, but not that it is fun. That part still needs thumbs.

### Putting it on the web

Godot exports to the web, and the build is hosted free on **GitHub Pages**. Phones needed extra care: on-screen buttons, a "rotate your phone" screen for portrait, and music that starts on the first tap because browsers block sound until then. **GoatCounter** counts visits.

### The leaderboard

A leaderboard needs somewhere shared to keep scores. I used **Supabase**, which gives you a Postgres database with a web API, so there is no server to run. The table is tiny:

```sql
create table public.scores_full (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 16),
  karma int not null check (karma between 0 and 2000),
  seconds numeric not null check (seconds between 180 and 86400),
  created_at timestamptz not null default now()
);

alter table public.scores_full enable row level security;
create policy "read scores" on public.scores_full for select to anon using (true);
create policy "add scores" on public.scores_full for insert to anon with check (true);
grant select, insert on public.scores_full to anon;
```

Row level security means the game can read and add scores, but not change or delete them. The game talks to it with Godot's `HTTPRequest` node: a `POST` to save a score, and a `GET` to list the top eight, ranked by karma and then by fastest time. Only the project's *publishable* key goes into the game. A secret key never should.

It also gave us our best bug. The leaderboard worked while it was empty, then said it couldn't be reached once it had scores. The server had started compressing its replies, the browser unzipped them, and then the game tried to unzip them again. One line fixed it:

```gdscript
# The browser already unzips replies; unzipping them again fails.
request.accept_gzip = not OS.has_feature("web")
```

### What I'd tell you before you try it

- Close the Godot editor while an AI is editing your files. Ours overwrote changes with its older copy.
- Be specific about what feels wrong ("I meant moving logs in every level starting from level 2").
- Play on a real phone. That's where small buttons show up.

## Now go play it

**[Karma](https://iliox.github.io/karma/)**: five chapters, Una to Tosh. Complete it, if you can, and put your name on the leaderboard.
