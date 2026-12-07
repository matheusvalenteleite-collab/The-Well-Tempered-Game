/**
 * Dnew-harpsichord-variation-1 (trial): HARPSICHORD (LIVE STRIKE), the recorded harpsichord with the small unevenness of a real
 * one's strikes (Patch.humanize: each strike's own onset a few ms, tuning a few cents, brightness, and the plectrum's attack
 * entered a hair into the recording). A twin of harpsichordSampled in every table keyed by sound id: it is the same instrument.
 */
export const HARPSI_LIVE_ID = "harpsichordLive";
/** The sound ids that are the recorded harpsichord. */
export const isHarpsiSound = (id: string): boolean => id === "harpsichordSampled" || id === HARPSI_LIVE_ID;
