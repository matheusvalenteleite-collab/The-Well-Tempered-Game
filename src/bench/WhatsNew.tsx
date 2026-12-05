/**
 * D1721, WHAT'S NEW: the NEW button on the selection screen's left column and the panel it opens, a digest of recent
 * releases by version, newest first (whats-new.ts). A small dot on the button while the live version is newer than the
 * one the player last opened the panel on (localStorage, always in try/catch). The developer view (unlock.ts) adds
 * each release's developer lines, marked apart (DEV). No words are drawn during play: this lives on the menu only.
 */
import { useState } from "react";
import { unlocked } from "./unlock.ts";
import { VERSION } from "./version.ts";
import { WHATS_NEW } from "./whats-new.ts";

const SEEN_KEY = "tb-whatsnew-seen";

function seenVersion(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, VERSION);
  } catch {
    /* no storage: the dot simply stays */
  }
}

export function NewButton({ open, dot }: { open: () => void; dot: boolean }) {
  return (
    <button type="button" id="lite-new" className="tb-settings-btn sel-settings sel-new" aria-label="WHAT'S NEW" onClick={open}>
      <span aria-hidden="true">★</span>
      <span>NEW</span>
      {dot && <i className="sel-new-dot" aria-hidden="true" />}
    </button>
  );
}

/** The NEW button with its panel and its dot (a self-contained piece for the selection screen). */
export function WhatsNew() {
  const [shown, setShown] = useState(false);
  const [dot, setDot] = useState(() => seenVersion() !== VERSION);
  const dev = unlocked();
  return (
    <>
      <NewButton
        dot={dot}
        open={() => {
          markSeen();
          setDot(false);
          setShown(true);
        }}
      />
      {shown && (
        <div className="howto-veil whatsnew-veil" role="dialog" aria-label="What's new" onClick={() => setShown(false)}>
          <div className="howto whatsnew" onClick={(e) => e.stopPropagation()}>
            <header className="whatsnew-head">
              <h2>WHAT'S NEW{dev ? " · DEVELOPER" : ""}</h2>
              <button type="button" id="whatsnew-close" className="tb-settings-btn" aria-label="Close" onClick={() => setShown(false)}>
                ✕
              </button>
            </header>
            <div className="whatsnew-body">
              {WHATS_NEW.map((e) => (
                <section key={e.v} className="whatsnew-entry">
                  <h3>
                    {e.v}
                    {e.date && <small>{e.date}</small>}
                  </h3>
                  <ul>
                    {e.p.map((l, i) => (
                      <li key={`p${i}`}>{l}</li>
                    ))}
                    {dev &&
                      (e.d ?? []).map((l, i) => (
                        <li key={`d${i}`} className="whatsnew-dev">
                          <b>DEV</b> {l}
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
