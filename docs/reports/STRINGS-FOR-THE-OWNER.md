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

## Which thumb leads changes the picture (added after your note)

You're right: the arrow depends on which thumb plays first. When the music passes from the left thumb to the right, it travels rightward across the phone. When it passes from right to left, it travels leftward. That gives each pass a second meaning on top of the bow's direction: **do your strokes follow the music's path, or run against it?**

| The music passes | Your strokes | What it is | What you hear |
|---|---|---|---|
| left → right | → → (following the path) | **one unbroken bow**, a down-bow | a seamless line, the notes melting into each other |
| right → left | ← ← (following the path) | **one unbroken bow**, an up-bow | the same seamlessness, but light and growing |
| left → right | ← ← (against the path) | **one bow, each note gently pressed**: what string players call *louré* or *portato* | the notes stay joined, but each one leans in softly: a pulse inside the slur, very Baroque |
| right → left | → → (against the path) | the same pressed slur, on a down-bow | joined, each note leaning in, with more weight |
| either way | → ← (toward each other) | **a bow change on the string** | the clean, connected détaché |
| either way | ← → (away from each other) | **a lifted bow change** | separated, crisper, bounced when quick |

Two more things shape every pass:

- **How fast the new thumb is moving when it lands.** A gentle brush makes the joins smooth; a quick, hard brush accents the new note (a strong, bitten stroke). This is the same rule as on one thumb: speed is energy.
- **Which bow the note gets is yours.** With converging thumbs, starting on the left gives the first note a down-bow; starting on the right gives it an up-bow. A violinist plans exactly this, putting the down-bows on the strong beats.

**What I'd keep:** all of the above. Each is a real string stroke (seamless slur, pressed slur, détaché, lifted détaché, accent), each is a different motion of the thumbs, and none needs the two thumbs to time anything together.

**What I'd leave out:** anything that needs both thumbs to move at exactly the same moment, or a gesture whose effect you couldn't hear at once, such as where along the bar you touch changing the tone colour. Too subtle for the ear, and too much to think about.

**What I'm not sure of:** whether "with or against the path" is easy to feel while playing. The listening page will play the same passage each way. If the pressed slur feels like a puzzle, the fallback is simple: same direction = slur, and nothing more.

## What I recommend

Build it, keep everything else in the free bow as it is, and make a new listening page. The page will play one passage four ways (all slurred down-bow, all slurred up-bow, toward each other, away from each other) so you can hear the four characters before you play them.

## Two questions

1. May I build this, with the listening page? I recommend yes.
2. On quick notes that you simply tap without moving, should they be slurred together (smooth), or should each get its own bow (separate)? I lean toward slurred, so that separating them is your choice.

*Pisendel (strings)*

## Sideways and up-and-down on one thumb (added 5 Dec, after the build)

Doing both at the same moment is hard, as you found with trills. The two-thumb bow mostly avoids it by putting them at different moments: the sideways brush that decides how the bow joins happens as the thumb lands, and the up-and-down things (the vibrato rock, a slide to the next note) come later in the note. Two safeguards keep them from spoiling each other: a small sideways wobble while you rock for vibrato is no longer read as a bow change, and once the thumb leaves its resting height (a slide) the vibrato lets go, so the pitch stays true. What stays hard is a big sway and a big rock at once; I did not ask for that anywhere. Comfort itself can only be judged by your thumbs.

## The horizontal mechanics on other instruments

- **Speed is energy.** How fast the holding thumb moves sideways could set the loudness of any sustained sound: winds (breath), voices, organ swell. Not the harpsichord or lute, whose notes die away by themselves.
- **The direction at a hand-over.** Thumbs moving the same way = joined; toward each other = re-articulated; away = detached. On winds this maps to slurred, tongued and separated notes; on voices to one vowel, a new syllable, a breath; on the harpsichord to overlapping (legato) versus lifted touches.
- **The landing brush.** A thumb landing on the move as a sharper attack: a harder pluck on the harpsichord, a stronger tongue on a wind.
- **Keep apart from vertical gestures.** Trills and slides stay up-and-down; the sideways vocabulary should act at the landing or on held notes, not during a shake.
