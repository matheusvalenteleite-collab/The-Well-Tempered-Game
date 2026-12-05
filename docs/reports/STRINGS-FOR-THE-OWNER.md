# Strings: playing the bow with two thumbs

*For the owner. A two-minute read. The technical detail is in docs/design/STRINGS-FREE-EXPRESSION.md.*

## In one paragraph

Your idea is right, and it is the missing half of the design. So far the bow lived in one thumb: how fast it moves is how loud the note is, and turning it around is a bow change. Your idea adds the second half. **When a note passes from one thumb to the other, the directions the two thumbs move in decide how the bow joins the notes.** This is the same choice a violinist makes at every note: keep the bow going (a slur) or change it. If both thumbs move the same way, the bow keeps going. If they move against each other, the bow changes. I recommend building it this way.

## The bow on the screen

Think of the whole phone as one bow lying across it:

- **Moving to the right (→) is a down-bow.** On a violin this is the stroke that starts at the heavy end of the bow. It begins with weight and naturally relaxes as it goes. Violinists save it for strong beats.
- **Moving to the left (←) is an up-bow.** It starts at the light tip and naturally grows. Violinists use it for upbeats and for notes that lead somewhere.

This holds for both thumbs, so the left and right thumbs share one bow, as your arrows suggest.

## The four passes

| Your thumbs | What it is | What you hear |
|---|---|---|
| **→ then →** (left thumb moves right, then right thumb moves right) | One long **down-bow** carried across both notes: a slur | The notes are joined with no break. The stroke opens with weight and then flows out. This is your arrow drawn from its start and thrown. |
| **← then ←** (left thumb moves left, then right thumb moves left) | One long **up-bow** carried across both notes: a slur | Joined, no break. The stroke starts light and grows toward the end. This is your arrow begun from its tip. It is a different gesture and a different sound, not a mirror image. |
| **→ ←** (thumbs move toward each other) | A **bow change** on the string: the classic détaché | Each note gets its own clean, connected stroke: your "ching, ching, ching". This is the everyday bowing of fast and moderate notes. |
| **← →** (thumbs move away from each other) | A **bow change with the bow lifted**: the notes separated, with a little air between them | Crisper, more detached strokes: bounced on quick notes, firmly set on slower ones. |

Two more cases:

- **A thumb that lands without moving** carries the bow on, so the note is slurred to the one before.
- **Lifting a thumb and putting it down again** still gives a separate note, as it does now.

On a single long note nothing changes: move faster to swell, turn the thumb around to change bow, and roll it gently up and down for vibrato.

## Why this feels natural

- **The thumbs moving toward each other or away from each other is the easiest motion to repeat fast.** Hands are steadiest when they mirror each other. So the most common thing a violinist does, changing bow on every note, becomes the most comfortable thing to do. It also sounds like it looks.
- **Both thumbs moving the same way is harder to repeat quickly, and that suits its meaning.** A slur is the special case: you choose it on purpose, for a phrase.
- **Nothing here adds notes, and every result is something a real violinist does.**

## What changes from my earlier fixes

Earlier I proposed that "opposite directions = bow change, same direction = slur". Your version is better in two ways. It tells a down-bow slur from an up-bow slur, and it tells the on-string détaché from the lifted one. My other two fixes still apply and matter even more now that direction carries meaning:

- A tiny wobble of a resting thumb will no longer count as a direction.
- Rolling the thumb for vibrato will never pull a note out of tune while you slide to the next one.

## One thing to know

The game learns a thumb's direction only once it starts to move. So for the passes to work, **land already moving, or start moving the moment you land**. This is the brushing motion your thumbs fell into naturally. A thumb that lands and waits is a slur.

## What I recommend

Build it, keep everything else in the free bow as it is, and make a new listening page. The page will play one passage four ways (all slurred down-bow, all slurred up-bow, toward each other, away from each other) so you can hear the four characters before you play them.

## Two questions

1. May I build this, with the listening page? I recommend yes.
2. On quick notes that you simply tap without moving, should they be slurred together (smooth), or should each get its own bow (separate)? I lean toward slurred, so that separating them is your choice.
