import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BenchApp } from "../../bench/BenchApp.tsx";
import { loadAllPieces } from "../../touch/fugue.ts";
import { markVersion } from "../../bench/version.ts";
import "../../bench/fonts/press-start-2p.css";
import "../../touch/touch.css";
import "../../bench/bench.css";

markVersion();
// D499b (main board): the screen's true visible height, for overlays that must reach its bottom edge (the score
// screen). iOS can report 100vh / 100dvh larger or smaller than what shows (a home-screen app in landscape, a turn).
{
  const setVh = () => document.documentElement.style.setProperty("--tb-vh", `${Math.round(window.visualViewport?.height ?? window.innerHeight)}px`);
  setVh();
  window.addEventListener("resize", setVh);
  window.addEventListener("orientationchange", () => setTimeout(setVh, 300));
  window.visualViewport?.addEventListener("resize", setVh);
}
// D1054: this page reads every piece's notes: they are all fetched before it is drawn.
void loadAllPieces().then(() =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BenchApp />
    </StrictMode>,
  ),
);
