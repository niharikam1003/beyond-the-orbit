export default function LegacyHome() {
  return (
    <main className="landing-shell">
      <div className="starfield" aria-hidden="true" />
      <div className="orbit orbit-one" aria-hidden="true" />
      <div className="orbit orbit-two" aria-hidden="true" />

      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="The Universe of Niharika home">
          <span className="wordmark-mark">N</span>
          <span>NIHARIKA MISHRA</span>
        </a>
        <span className="signal"><span /> PORTFOLIO SYSTEMS ONLINE</span>
      </header>

      <section className="hero" id="home" aria-labelledby="hero-title">
        <p className="eyebrow"><span className="eyebrow-line" /> PERSONAL PORTFOLIO · 001</p>
        <h1 id="hero-title">THE UNIVERSE<br /><span>OF NIHARIKA</span></h1>
        <p className="hero-copy">A Universe of Ideas, Data &amp; Possibilities.</p>
        <div className="hero-rule" />
        <p className="hero-role">DATA SCIENCE ENTHUSIAST <i /> ANALYTICS PROFESSIONAL <i /> DEVELOPER</p>
        <div className="phase-note">
          <span className="note-index">01</span>
          <span>MISSION PREPARATION</span>
          <span className="note-status">SYSTEMS INITIALIZING</span>
        </div>
      </section>

      <footer className="footer">
        <span>DEEP SPACE · INDIA</span>
        <span>AN EXPLORATION OF IDEAS</span>
        <span className="footer-coordinates">19°04′ N &nbsp; 72°52′ E</span>
      </footer>
    </main>
  );
}
