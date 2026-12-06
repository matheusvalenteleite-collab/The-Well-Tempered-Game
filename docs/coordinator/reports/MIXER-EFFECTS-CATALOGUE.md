# Per-voice effects layer for LISTEN mode: catalogue and recommendation

Research only; nothing in the repo was touched. Web search was thin: no published phone benchmarks, and nothing specific on Moises, Ableton Note or Endlesss controls. Those app notes come from general knowledge and are marked "unverified".

Jargon: "wet/dry" = how much processed sound is mixed with the original. "Send" = a shared effect that every voice feeds into by its own amount (one reverb for the whole mix, not one per voice). "Convolution" = reverb made by playing the sound through a recording of a real room. "Algorithmic" = reverb made by feedback maths.

## 1. Catalogue

Rule key: NONE = no conflict. CHECK = ask the owner. BREAKS = conflicts with a standing rule.

| Effect | What you hear | Why it helps with a Bach line | Web Audio nodes | Phone CPU | Rule risk |
|---|---|---|---|---|---|
| Room / reverb | A voice sounds further back and in a space | A wetter voice sits behind the others, so the dry voices stand out | ConvolverNode (convolution) or a Freeverb-style feedback network (algorithmic) | Convolution is heavier. Cost grows with impulse length, and old iOS Safari crashed on large buffers. Use one shared send with a short IR (impulse response, the room recording, 1-2 s), or algorithmic. | NONE. A long tail can blur fast notes and mask other voices, so cap it. |
| Echo / delay, smooth (short, 30-120 ms, 1-2 repeats, soft) | A thickened, "roomy" repeat that does not read as separate notes | Gives a voice depth | DelayNode + GainNode feedback + BiquadFilter in the loop | Very low | CHECK. Dense repeats can read as added notes. |
| Echo, rhythmic (beat-length repeats, tempo-synced) | Audible repeats of each note on the beat | Poor for counterpoint. Repeats of one voice smear into the others and clash with the harmony. | Same as above | Very low | CHECK, flagged: the owner may count audible repeats as added notes ("never add notes"). Not recommended as the default. The owner asked for echo first, so offer the smooth version above, and any rhythmic mode only if he approves it by ear. |
| Pan (stereo place) | Voice sits left, centre or right | Spatial separation is the strongest aid for following a line. Humans pick out sources by place. | StereoPannerNode | Negligible | NONE. Not a loudness change. |
| Width | Narrow = mono-ish, wide = spread | Wide voices feel open, narrow ones feel focused | Two panners + tiny delay (Haas, a 5-20 ms offset between ears), or a mid/side matrix (ChannelSplitter, Gain, ChannelMerger) | Low | NONE. Does not work on a mono source without a delay trick. Phone speakers are often mono or near-mono, so pan and width do little there; they need headphones. |
| Tone / brightness | Darker (muffled) to brighter (airy) | A dark voice recedes and a bright one comes forward. It also lets a bass be heard through other lines. | BiquadFilterNode (lowpass and highshelf) | Negligible | NONE. Changes level slightly; the owner allows loudness gestures. |
| Near / far (combined) | One dial: close and dry and bright, to distant, quieter, duller, wetter | The most natural "bring this line forward / push it back" gesture. Matches how real distance sounds. | One GainNode + one lowpass BiquadFilter + a send gain to the shared reverb, all driven by a single value | Low if reverb is shared | CHECK on the bass: the far end must not let the bass vanish. Clamp the level drop (the bass stays audible). Otherwise NONE. |
| Chorus / ensemble | Voice becomes a small group, shimmering | Mostly decoration. Can make a thin line more present. | 2-3 DelayNodes modulated by OscillatorNode (LFO) | Low-medium | CHECK. It is a synthesized effect, so it is fine on synthesized sounds. On classical instruments (lute, harp, harpsichord) it implies something they cannot do. A pitch-wobbling chorus also muddies intonation. |
| Octave / doubling | A copy an octave up or down | Not useful for hearing the line | Pitch-shift (AudioWorklet) or a second player | Medium to high | BREAKS "never add notes". Do not build. |
| Saturation / warmth | Soft grit, more harmonics | A thin voice cuts through, and the bass becomes audible on small speakers | WaveShaperNode with a soft curve | Low | CHECK. Heavy distortion buried the polyphony before (the owner's own rule on listening-page checks). Keep it gentle, and test each voice alone. |
| Tremolo / vibrato | Level wobble / pitch wobble | Decorative, none for counterpoint | LFO into a gain / detune | Negligible | BREAKS for instruments that cannot do it (harp, harpsichord, organ). Not for the first set. |
| Compression, "glue" | Even level | Quiet notes in a voice get heard | DynamicsCompressorNode | Low | CHECK. It acts on loudness, which the owner wants free, and it fights his "loudness is never tied to the score". |
| Sustain / "hold" | Longer notes | | | | BREAKS for classical instruments. |

Every effect above must be applied only to what the player already hears. None may change which notes are played.

Instrument rule: "classical instruments play only as their players can". Reverb, pan and tone are acoustically honest. Chorus, saturation, tremolo and octave effects are not. If the layer is offered on a classical instrument, include only the first group (room, near/far, pan, tone, width).

Mono caveat: a phone's speaker is often mono and the player may not wear headphones. Pan and width then do little. Near/far and tone still work in mono, so lead with those.

## 2. How good apps expose a second layer

URLs I could retrieve are below. Items marked "unverified" are from memory.

- **Koala Sampler.** Live effects on the Perform screen apply while a finger is down, release turns them off, and a HOLD button latches them. Several can stack with several fingers. FILTER, PITCH and VIBROFLANGE react to how far you slide from the middle. Another 26 effects can be assigned per channel in the mixer. Pattern: a separate screen, momentary by default, one big pad per effect, a slide for amount. https://metawork-studio.github.io/koala-documentation/mobile/9-effects and https://metawork-studio.github.io/koala-documentation/mobile/6-perform.html
- **OP-Z and EP-133 (teenage.engineering) punch-in effects.** Hold a pad to apply and release to remove; no menu. https://teenage.engineering/guides/op-z/punch-in-effects and https://teenage.engineering/guides/ep-133/effects
- **FL Studio Mobile.** Long-press a channel icon to open a channel menu with pan and level sliders. A press-and-hold opens the hidden layer without adding clutter to the main strip. https://www.image-line.com/fl-studio-learning-content/fl-studio-mobile-online-manual/html/plugins/FL%20Studio%20Mobile_Editors.htm
- **Logic Pro for iPad and Cubasis 3.** Double-tap a pan or level control to reset it to centre. A cheap, discreet way to "avoid" an effect. https://support.apple.com/guide/logicpro-ipad/lpip2dc06e7c/ipados and https://download.steinberg.net/downloads_software/Cubasis/Cubasis_3_Web_Help/MIXER.html
- **GarageBand, Ableton Note, Endlesss, Moises, Apple Music Sing, Spotify mixing, iOS Control Center long-press.** Not retrieved (unverified from memory). GarageBand's Live Loops and Track Controls use a knob panel behind an icon. iOS Control Center expands a tile by long-press into a larger single control. Apple Music Sing is one slider with a single clear purpose. The common pattern is: a plain primary control, an optional expansion on long-press or a small chevron, then one big control per effect.

Design takeaways: open by long-press or swipe on the voice's own slider (never a settings page, per the owner's rule); show 3-4 large controls, not a grid of knobs; each a single dial or pad; double-tap resets to off; prefer momentary or "springs back" behaviour so it is easy to avoid, with an optional latch.

## 3. Recommended first set (one big control each)

1. **Near / far.** One dial: near = dry, bright, full level; far = lower (clamped so the bass stays audible), duller, wetter. It is the most intuitive way to bring a voice forward or push it back, and works on a mono speaker. Rule risk is only the bass clamp.
2. **Room.** One dial that raises the reverb send and lengthens the tail together. Use one shared reverb (algorithmic, or a short convolution IR) with a per-voice send. Cheap, and it is the classic first effect. Cap the tail so it does not blur the fast notes.
3. **Pan** (with a "narrow/wide" feel as its second half, if desired). One left-right dial. Best on headphones, so offer it but do not lead with it.
4. **Echo, the smooth version.** One dial that raises both delay mix and time together, kept short with soft repeats. The owner asked for echo first. If kept in the first set, build this soft version and put the rhythmic mode behind his decision, since its repeats may count as "adding notes". It is the one item here that needs his ruling before listening tests.

Tone/brightness is folded into near/far, so it does not need its own control at first.

Order for later: 5. Tone as its own dial. 6. Width. 7. Gentle warmth (saturation), synthesized sounds only. 8. Chorus/ensemble, synthesized sounds only. Never: octave/doubling, sustain, tremolo on classical instruments.

Before shipping any of these: the owner must hear an A/B listening page, per his rule, and it must pass the machine checks (each voice alone sounds as notes, no voice masks the others, the variant differs from A).
