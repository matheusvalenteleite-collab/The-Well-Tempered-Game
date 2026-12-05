/** D1740: the optional star row on a finished piece's result: one tap, kept; tap another star to change it. */
import { useState } from "react";
import { tr } from "../i18n/index.ts";
import { addRating, type Rating } from "./ratings.ts";

export function RateStars({ make, full, send }: { make: (stars: Rating["stars"]) => Rating; full: boolean; send?: () => void }) {
  const [got, setGot] = useState<number>(0);
  const [kept, setKept] = useState(true);
  return (
    <div className="tb-rate" id="rate-box">
      <span className="tb-rate-label" id="rate-label">
        {got ? (kept ? tr("THANK YOU") : tr("NOT KEPT ON THIS BROWSER")) : tr("RATE YOUR EXPERIENCE")}
      </span>
      <span className="tb-rate-stars" role="group" aria-label={tr("RATE YOUR EXPERIENCE")}>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <button
            key={n}
            type="button"
            id={`rate-${n}`}
            className={`tb-rate-star${n <= got ? " on" : ""}`}
            aria-label={`${n}`}
            aria-pressed={n === got}
            onClick={() => {
              setKept(addRating(make(n), got > 0));
              setGot(n);
            }}
          >
            ★
          </button>
        ))}
      </span>
      {full && send && (
        <button type="button" id="rate-send" className="tb-rate-send" onClick={send}>
          {tr("SEND RATINGS")}
        </button>
      )}
    </div>
  );
}
