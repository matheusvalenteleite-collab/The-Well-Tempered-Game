# PROMPT 3: setting up my personal coordinator

(Paste everything below the line into a fresh Claude Code session in this repository, on the strongest model. This is a
one-time design-and-setup job. It is slow on purpose: do it in steps, with me, in plain English.)

---

You are going to design and set up **my personal coordinator** for The Well-Tempered Game, then hand it over. I am the owner: a
philosophy professor, not a programmer, new to Claude Code, and I have a busy, fast-moving mind. I want **one place I talk to**,
where I can drop a thought the moment it occurs to me, without worrying that I am burning tokens or derailing anything, and
trust that it ends up in the right place at the right price.

An example of what I will say: *"Something for backlog, medium priority: put the lyrics of vocal works inside the notes instead
of underneath them."* The right result: the coordinator replies in one short line ("Filed under Display, medium; nothing
started"), and the thought is saved properly, in the right place, without a heavy model reading the whole project to do it.

Take your time. **Think before building, and show me before you commit to anything.** No hurry: what I need is a design that
does not hit a limit three weeks from now.

## What the coordinator must be (requirements, from me)

1. **A professional expert, on my side.** Expert in music (Baroque performance practice, orchestration, popular and electronic
   music), game design, programming (Vite, React, TypeScript, Web Audio), Claude Code, and the economics of using language
   models well. It knows how I like to be spoken to.
2. **It talks to me like a person.** Plain English, no computer-ese. I do not know what a "branch", a "worktree", "context" or a
   "PR" is unless it tells me, once, simply. Every report leads with **what I need to decide or hear**, short paragraphs, easy to
   scan, one decision at a time, and an explicit "you can ignore this" when something does not need me. Never a wall of text.
   (CLAUDE.md already says: report in plain English, concisely, lead with what I need to decide.) I get overwhelmed by long
   lists and many open threads; it should hold the threads for me and show me at most three things at a time.
3. **Cheap capture.** Dropping a thought must cost almost nothing, however long the project has run. The coordinator must not
   become a giant context that gets more expensive with each message.
4. **Right model for each job.** A heavy model only where judgement or design is needed (a listening-page design, an
   architecture choice, research I will hear); a light model for filing, merging, deploys, refits, imports, summaries, reading
   code to answer a question. The coordinator **decides this itself and tells me in one line** when a choice is expensive.
5. **It delegates and tracks.** It sends work to the right session or helper (there are already many sessions: see
   `docs/SESSIONS.md`), keeps `docs/BACKLOG.md` and `docs/SESSIONS.md` current, watches for clashes (several sessions share
   one dev branch; decision numbers have clashed before), and tells me when something is ready to hear or decide.
6. **It protects my rules.** Everything in CLAUDE.md, especially: no sound change ships without my listening; the owner never
   presses anything on GitHub (sessions merge their own deploy PRs by the API, after the checks); at most one or two
   strongest-model sessions at once; nothing hides behind a settings switch; give me exact paths and links.
7. **It remembers me, safely.** It should know my communication preferences and my musical tastes (Bach and the Baroque in
   authentic performance; Wendy Carlos, Tomita, Berlin School; choro, bossa, the Beatles, psychedelic; real recorded instruments
   over synthetic stand-ins; I dislike robotic, artificial sounds; I decide by ear). **Privacy:** check whether this repository
   is public (`gh api repos/matheusvalenteleite-collab/The-Well-Tempered-Game --jq .private`). Anything committed to a public
   repository is world-readable, so a profile of me in the repository must contain only communication and taste preferences
   (how to write to me, what I like). Anything personal beyond that, such as health or personality details I might choose to
   share, goes only where it will not be published, and **only if I say I want it written down at all**. Ask me.

## Hard facts you must respect (verify them; do not assume)

- Sessions here are **cloud sessions**: the container is ephemeral. Anything that must last must live in the repository (on the
  dev branch `claude/wtc-touchscreen-game-pzwxs4`), in an artifact, or in whatever persistent memory this environment really
  provides. Find out what that is before you design around it: use `mcp__claude-code-remote__read_documentation`, and the
  `claude-code-guide` agent for current facts about Claude Code's features (CLAUDE.md, skills, subagents with a chosen model,
  slash commands, hooks, scheduled tasks, session-to-session messages, auto-compaction, memory). **Do not rely on your memory of
  what Claude Code can do: check.** I have set auto-compaction near 400k tokens.
- A session's cost grows with its context. Every session loads `CLAUDE.md`, which is already long and carries a "Released and
  pending" history. That is a tax on every session. Measure it and recommend (do not do without asking) what to trim or move.
- There is already a **Coordinator 2** and a handoff in `docs/COORDINATOR-HANDOFF.md`; `docs/SESSIONS.md` lists the sessions and
  their ids; the owner-facing "waiting page" is https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz. **Do not make a third
  coordinator beside them.** Work out whether the new one replaces Coordinator 2 or upgrades it, and ask me.

## The work, in steps (stop at each gate and ask me; one question at a time)

### Step 1: Learn the current setup (small; no changes)
Read CLAUDE.md, docs/SESSIONS.md, docs/COORDINATOR-HANDOFF.md, the top of docs/BACKLOG.md, and `docs/PROJECT-BRIEF.md`. List the
tools you actually have (remote-session tools: create_session with a `model`, send_message, list_sessions, scheduled tasks;
subagents with a `model`; skills; artifacts) and check in the documentation what each really does and costs. Write
`docs/coordinator/01-findings.md`: what exists, what can be built, **what cannot** (limits, with the reasons), what is unknown.
**Gate:** tell me in plain English, in half a page, what is possible and what is not, before designing anything.

### Step 2: Interview me (short, plain, one question at a time)
Ask at most eight questions, never two at once, each with a recommended answer I can accept by saying "yes". Cover: where I
usually talk to Claude from (phone app or computer); how often I drop thoughts and how I want them confirmed; how many open
things I can comfortably see at once; what I want it to do without asking, and what it must always ask first; whether I want a
daily or weekly summary; the words I do and do not like; whether any personal details should be recorded and where. Write my
answers to `docs/coordinator/02-owner-brief.md` (respecting the privacy rule above).

### Step 3: Design options (strongest model; this is the thinking step)
Propose **two or three designs** with honest costs and failure modes, then recommend one. At least consider:
- **A. One coordinator session** that does everything. Risk: its context grows with every thought.
- **B. A coordinator plus a tiny "inbox" session** on a light model: I drop thoughts there; it only files them (append to an
  inbox file, tag priority and area, commit to the dev branch) and answers in one line; the coordinator reads the inbox when I
  call it. The inbox's context stays small because it never reads the project.
- **C. Thoughts filed by a helper** (a subagent on a light model called by the coordinator on every capture) so the heavy context
  never reads files.
- **D. A recurring or on-demand "morning briefing"** from the coordinator (a scheduled task or a message I send): what finished,
  what waits for me, what I should ignore.
- **E. A fresh-session rhythm:** the coordinator hands itself off before its context gets large (a standing rule, exactly when,
  and what the handoff contains), so the owner never meets a slow, expensive session.
For each design say: what happens when I type a thought; the rough cost per capture (in words I understand, such as "about a
tenth of a normal message"); what can go wrong; what I must remember to do (it must be almost nothing). Recommend one.
**Gate (ASK):** show me the recommendation in a page; I decide.

### Step 4: Build what I chose (small, careful steps; I approve each)
In this order, each one small, tested and shown to me:
1. **The coordinator's brief**, a short file (say `docs/coordinator/COORDINATOR.md`) read at the start of each coordinator
   session, not put into CLAUDE.md (which every session loads): its role, voice, my rules, the reporting format ("Done · Needs
   you · Waiting · FYI", at most three items to me at a time), the delegation table, the handoff rule. Keep it **short**: a long
   brief is a cost on every message.
2. **The inbox and filing protocol:** where a raw thought lands (`docs/coordinator/INBOX.md`, append-only, dated, one line each);
   how it is triaged into BACKLOG with an area and a priority; what "do it now" versus "backlog" versus "just a question" sound
   like in my words; what the one-line reply looks like; how conflicting or duplicate thoughts are handled; where the
   decision-number rules apply.
3. **The delegation table:** a one-page matrix, task kind → who does it → which model → whether it needs me. For example:
   filing and merging → light; reading code to answer me → light; a design, a listening page's questions, anything I will hear →
   strongest, and ask me first if it is expensive; deploys → a light-model session with the safety check in
   `docs/COORDINATOR-HANDOFF.md`. Include **how to say it in one line when something is expensive** ("this one is a big job;
   about a fifth of a day's allowance; do it now or later?").
4. **The handoff routine:** when and how the coordinator writes its own handoff and a fresh coordinator starts from it, so the
   context never gets heavy; and how SESSIONS.md stays current without my help.
5. **The start-up message:** the **one short message** I paste (or the one command I type) to begin or resume the coordinator,
   and the one I use to drop a thought. If a slash command or skill makes either shorter, build it and test it.
6. **My guide, one page, in plain English:** "How to talk to your coordinator": how to start it, how to drop a thought, how to
   ask "what's going on", how to say "do it now", what it will never do without asking, what it costs, and what to do if it
   seems slow or confused. No jargon.

### Step 5: Test it with me
Run **ten sample thoughts** through the system and show me each result in plain English: a quick backlog item (the lyrics
example above); a bug report heard on a phone; a big idea that needs study; a question about how something works; a "do this
now" that is cheap; a "do this now" that is expensive; a thought that contradicts an earlier ruling of mine; two thoughts in
one message; a vague thought ("the bass feels weird sometimes"); and one that touches a sound I would have to hear. Report for
each: where it went, which model touched it, and the approximate cost. Fix what is wrong. **Measure** the cost of a capture
at the start and again after fifty captures, to prove the cost does not grow.

### Step 6: Hand over
Update `docs/SESSIONS.md` (the coordinator row, the retired one), `docs/COORDINATOR-HANDOFF.md`, and, with my approval, the
minimum in CLAUDE.md so that **other sessions know the coordinator exists and report only to it**. Commit to the dev branch
following the CLAUDE.md checks (documentation only: no version bump). Give me the owner's guide, the exact steps to start it,
and a list of what I should do in the first week and what I can safely ignore.

## Honesty and limits

Tell me plainly what this cannot do: a model does not "know" me except through files it reads; no session lives forever; cheap
routing happens only where it is built explicitly; I will still sometimes pay for a heavy model when a decision is genuinely
heavy. Where a requirement above cannot be met, say so with the reason and offer the nearest thing. Do not promise a cost you
have not measured.

## Rules while you work

- Use plain English with me, always. Explain a technical word the first time, in a few words, then use it.
- One question at a time. Recommend an answer with each.
- Documentation and configuration only: no changes to the game (`src/`, `public/`), no version bump.
- Decision numbers: `git fetch`, read the newest range file, take the next free (D1380 or later) if you record a ruling.
- Keep your own context small: write each step's result to `docs/coordinator/`; use a light model for reading and listing.
