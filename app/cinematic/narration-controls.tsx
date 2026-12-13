import { useEffect, useRef, useState } from "react";
import type { Planet, HostSpeech } from "./astronaut-controller";
type Status = "ready" | "loading" | "playing" | "paused" | "error";
type Manifest = { generated: boolean; segments: string[] };
type Session = {
  resume: () => void;
  pause: () => void;
  dispose: () => void;
  setMuted: (muted: boolean) => void;
};

function ControlIcon({ name }: { name: "mic" | "play" | "pause" | "stop" | "volume" | "muted" }) {
  const paths = {
    mic: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4 M9 22h6",
    play: "M8 5l12 7-12 7z",
    pause: "M9 5v14 M15 5v14",
    stop: "M6 6h12v12H6z",
    volume: "M4 9h4l5-4v14l-5-4H4z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14",
    muted: "M4 9h4l5-4v14l-5-4H4z M17 10l5 5 M22 10l-5 5",
  };
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function NarrationControls({ planet, onSpeech }: {
  planet: Planet;
  onSpeech: (playback: HostSpeech, active: boolean) => void;
}) {
  const [status, setStatus] = useState<Status>("ready");
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [source, setSource] = useState("");
  const [muted, setMuted] = useState(false);
  const [complete, setComplete] = useState(true);
  const session = useRef<Session | null>(null);
  const mute = useRef(false);
  const replay = useRef<Manifest | undefined>(undefined);
  const activity = useRef(0);
  const voice = useRef<HostSpeech>({ activity: () => activity.current });
  const callback = useRef(onSpeech);

  useEffect(() => { callback.current = onSpeech; }, [onSpeech]);
  useEffect(() => () => {
    session.current?.dispose();
    session.current = null;
  }, []);

  function stop() {
    session.current?.dispose();
    session.current = null;
    setStatus("ready");
    setCaption("");
  }

  async function start(full = complete, cached?: Manifest) {
    stop();
    setOpen(true);
    setStatus("loading");
    setSource("");
    const request = new AbortController();
    const synth = window.speechSynthesis;
    let utterance: SpeechSynthesisUtterance | null = null;
    let cursor = 0;
    let paused = false;
    let restartOnResume = false;
    let segments: string[] = [];
    let pulse = 0;
    let animation = 0;
    const current = () => !request.signal.aborted;
    const speaking = (active: boolean) => {
      cancelAnimationFrame(animation);
      activity.current = 0;
      callback.current(voice.current, active);
      if (!active) return;
      const update = (time: number) => {
        activity.current = mute.current ? 0 : Math.max(0, 1 - (time - pulse) / 240) * 0.6 + 0.18;
        animation = requestAnimationFrame(update);
      };
      animation = requestAnimationFrame(update);
    };
    const fail = (message: string) => {
      if (!current()) return;
      speaking(false);
      setStatus("error");
      setSource(message);
    };
    const started = () => {
      if (!current() || paused) return;
      pulse = performance.now();
      setCaption(segments[cursor]);
      setStatus("playing");
      speaking(true);
    };
    const next = () => {
      if (!current()) return;
      cursor += 1;
      if (cursor === segments.length) stop();
      else playBrowser();
    };
    const playBrowser = () => {
      if (!synth || !("SpeechSynthesisUtterance" in window)) {
        setCaption(segments.join(' '));
        fail("Voice unavailable on this device.");
        return;
      }
      setCaption(segments[cursor]);
      utterance = new SpeechSynthesisUtterance(segments[cursor]);
      utterance.lang = "en";
      utterance.rate = 0.95;
      utterance.volume = mute.current ? 0 : 1;
      utterance.onstart = started;
      utterance.onboundary = () => { pulse = performance.now(); };
      utterance.onend = next;
      utterance.onerror = () => {
        setCaption(segments.join(" "));
        fail("Voice unavailable. Select Play to try again.");
      };
      synth.speak(utterance);
    };
    function clearBrowserVoice() {
      if (!utterance) return;
      utterance.onend = null;
      utterance.onerror = null;
      utterance.onstart = null;
      utterance.onboundary = null;
      utterance = null;
      synth?.cancel();
      synth?.resume();
    }
    session.current = {
      pause: () => {
        paused = true;
        synth?.pause();
        speaking(false);
        setStatus("paused");
      },
      resume: () => {
        paused = false;
        if (restartOnResume) {
          restartOnResume = false;
          playBrowser();
        } else { synth?.resume(); started(); }
      },
      setMuted: () => {
        if (!utterance) return;
        clearBrowserVoice();
        if (paused) restartOnResume = true;
        else playBrowser();
      },
      dispose: () => {
        request.abort();
        clearBrowserVoice();
        speaking(false);
      },
    };
    try {
      let data = cached;
      if (!data) {
        const response = await fetch("/api/narration?planet=" + planet, {
          method: full ? "GET" : "POST",
          headers: full ? {} : { "x-orbit-mode": "overview" },
          signal: request.signal, cache: "no-store",
        });
        if (!response.ok) throw Error();
        data = await response.json() as Manifest;
      }
      if (!current()) return;
      segments = data.segments;
      if (!segments.length) { fail("No published narration yet."); return; }
      replay.current = data;
      setSource(data.generated ? "AI Overview" : full ? "Complete Reading" : "Overview unavailable / Complete Reading");
      playBrowser();
    } catch {
      if (current()) fail("Narration is temporarily unavailable.");
    }
  }

  function toggleMute() {
    mute.current = !mute.current;
    setMuted(mute.current);
    session.current?.setMuted(mute.current);
  }

  if (!open) return <button className="companion-mic" type="button" aria-label="Choose narration mode" onClick={() => { setSource(""); setOpen(true); }}><ControlIcon name="mic" /></button>;
  return (
    <div className="companion-narration">
      <div className="companion-controls" aria-label="Narration controls">
        <button type="button" aria-label={status === "playing" ? "Pause narration" : status === "paused" ? "Resume narration" : "Play narration"} disabled={status === "loading"} onClick={() => {
          if (status === "playing") session.current?.pause();
          else if (status === "paused") session.current?.resume();
          else void start(complete, replay.current);
        }}>{status === "playing" ? <ControlIcon name="pause" /> : <ControlIcon name="play" />}</button>
        <button type="button" aria-label="Stop narration" onClick={() => { stop(); setOpen(false); }}><ControlIcon name="stop" /></button>
        <button type="button" aria-label={muted ? "Unmute narration" : "Mute narration"} aria-pressed={muted} onClick={toggleMute}>{muted ? <ControlIcon name="muted" /> : <ControlIcon name="volume" />}</button>
        {[true, false].map(full => (
          <button key={String(full)} type="button" aria-pressed={complete === full} onClick={() => {
            if (complete === full) return;
            stop();
            replay.current = undefined;
            setSource("");
            setComplete(full);
          }}>{full ? "Complete Reading" : "AI Overview"}</button>
        ))}
      </div>
      <small role="status">{status === "loading" ? "Preparing narration..." : status === "ready" ? "Switch mode or press Play" : (status === "playing" ? (muted ? "Muted" : "Speaking") : status === "paused" ? "Paused" : "") + " " + source}</small>
      {caption && <p className="companion-caption">{caption}</p>}
    </div>
  );
}
