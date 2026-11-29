/**
 * The generator page (29 November 2026): four generators on its first screen; the chorale generator
 * works, the others are announced. The screen in the address's #hash, so a link can open either.
 */
import { useEffect, useState } from "react";
import { ChoraleGenerator } from "./Chorale.tsx";

const GENERATORS = [
  { id: "chorale", name: "Chorale Generator", about: "Four-part settings of ten hymns Bach harmonised, in three stages.", ready: true },
  { id: "fugue", name: "Fugue Generator", about: "Expositions and fugues on a subject.", ready: false },
  { id: "canon", name: "Canon Generator", about: "Canons at the interval and distance you choose.", ready: false },
  { id: "completion", name: "Unfinished Fugues Completion", about: "Completions of the fugues Bach left unfinished.", ready: false },
];

const route = () => (location.hash === "#chorale" ? "chorale" : "menu");

export function App() {
  const [screen, setScreen] = useState(route);
  useEffect(() => {
    const on = () => setScreen(route());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = (s: string) => {
    try {
      history.replaceState(null, "", s === "menu" ? location.pathname : `#${s}`);
    } catch {
      /* the frame may refuse; the screen changes all the same */
    }
    setScreen(s);
  };
  if (screen === "chorale") return <ChoraleGenerator onBack={() => go("menu")} />;
  return (
    <main className="gen-home">
      <header className="gen-hero">
        <p className="gen-eyebrow">The Well-Tempered Game</p>
        <h1>Generators</h1>
        <p className="gen-lede">Music written in Bach's manner, learnt from his own works.</p>
      </header>
      <nav className="gen-cards" aria-label="Generators">
        {GENERATORS.map((g) => (
          <button key={g.id} className={g.ready ? "gen-card" : "gen-card later"} disabled={!g.ready} onClick={() => go(g.id)}>
            <b>{g.name}</b>
            <span>{g.about}</span>
            {!g.ready && <em>Under construction</em>}
          </button>
        ))}
      </nav>
    </main>
  );
}
