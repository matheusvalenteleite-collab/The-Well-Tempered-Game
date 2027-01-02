/**
 * D2172: THE ERROR SCREEN. A fault in the program left a blank page (a fault while drawing a screen) or a frozen
 * one (a fault in the game's own loop). Now it says so, with START AGAIN (the page loaded afresh; all progress
 * is kept on the device) and COPY REPORT, for the player to send by hand: nothing is ever sent by itself.
 * The game is taken off the page, so that its notes stop.
 */
import { Component, type ErrorInfo, type ReactNode } from "react";
import { tr } from "../i18n/index.ts";
import { onFatal } from "../touch/fatal.ts";
import { VERSION } from "./version.ts";

/** What COPY REPORT copies. */
export function faultReport(e: unknown, where = ""): string {
  const agent = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const what = e instanceof Error ? `${e.name}: ${e.message}\n${e.stack ?? ""}` : String(e);
  return `${VERSION} · ${agent}\n${what}${where ? `\n${where.trim()}` : ""}`;
}

export class ErrorScreen extends Component<{ children: ReactNode }, { report: string | null }> {
  state = { report: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { report: faultReport(e) };
  }
  componentDidCatch(e: unknown, info: ErrorInfo) {
    this.setState({ report: faultReport(e, info.componentStack ?? "") });
  }
  show = (e: unknown) => this.setState({ report: faultReport(e) });
  componentDidMount() {
    onFatal(this.show);
  }
  componentWillUnmount() {
    onFatal(null);
  }
  render() {
    const { report } = this.state;
    if (report === null) return this.props.children;
    return (
      <div className="tb-mobile-only tb-error" role="alert">
        <h1 className="tb-mobile-only-title">{tr("SOMETHING WENT WRONG")}</h1>
        <p className="tb-mobile-only-why">{tr("The game has stopped. Your records and settings are safe.")}</p>
        <button type="button" id="error-again" className="tb-play" onClick={() => location.reload()}>
          ▶ {tr("START AGAIN")}
        </button>
        <button
          type="button"
          id="error-report"
          className="tb-report"
          onClick={(ev) => {
            const btn = ev.currentTarget;
            const byHand = () => window.prompt("Copy the report:", report);
            if (!navigator.clipboard) return void byHand();
            navigator.clipboard.writeText(report).then(() => (btn.textContent = tr("REPORT COPIED")), byHand);
          }}
        >
          {tr("COPY REPORT")}
        </button>
      </div>
    );
  }
}
