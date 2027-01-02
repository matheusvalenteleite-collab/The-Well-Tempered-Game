/**
 * D2172: the chosen sound's recordings could not be downloaded: said on the piece's box, before PLAY (until now
 * the game played its stand-in, synthesized sounds without a word, and the player took them for the instrument).
 */
import { tr } from "../i18n/index.ts";

export function MissingSound({ again, trying }: { again: () => void; trying: boolean }) {
  return (
    <p className="tg-note tb-missing-sound" id="missing-sound" role="status">
      {trying ? (
        tr("DOWNLOADING THE INSTRUMENT…")
      ) : (
        <>
          {tr("THE INSTRUMENT IS NOT DOWNLOADED: A SIMPLER SOUND PLAYS.")}{" "}
          <button type="button" id="missing-again" className="tg-link" onClick={again}>
            {tr("TRY AGAIN")}
          </button>
        </>
      )}
    </p>
  );
}
