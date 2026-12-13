import type { PlanetDestination } from "./planet-field";

export type Visit = "first" | "returning";
export type Planet = PlanetDestination["type"];
export type HostContext =
  | { phase: "idle" }
  | { phase: "welcoming"; visit: Visit }
  | { phase: "exploring" }
  | { phase: "planet-landing"; planet: Planet };

// A greeting provider can resolve text from HostContext. A playback adapter can
// dispatch these events from audio start/end and supply its live 0–1 activity.
export type HostSpeech = { activity: () => number };
export type HostState = HostContext | { phase: "speaking"; context: HostContext; playback: HostSpeech };
export type HostEvent =
  | HostContext
  | { phase: "welcome-ended" }
  | { phase: "speaking"; context: HostContext; playback: HostSpeech }
  | { phase: "speech-ended"; playback: HostSpeech };

export const initialHostState: HostContext = { phase: "idle" };

export function hostContext(state: HostState): HostContext {
  return state.phase === "speaking" ? state.context : state;
}

export function astronautReducer(state: HostState, event: HostEvent): HostState {
  if (event.phase === "speaking") {
    return hostContext(state) === event.context ? event : state;
  }
  if (event.phase === "speech-ended") {
    return state.phase === "speaking" && state.playback === event.playback ? state.context : state;
  }
  if (event.phase === "welcome-ended") {
    return hostContext(state).phase === "welcoming" ? { phase: "exploring" } : state;
  }
  // Navigation invalidates any outstanding greeting or playback callbacks.
  return event;
}

const visitKey = "beyond-the-orbit:entered";

export function recordUniverseEntry(storage?: Pick<Storage, "getItem" | "setItem">): Visit {
  let visit: Visit = "first";
  try {
    const visits = storage ?? window.localStorage;
    visit = visits.getItem(visitKey) === "1" ? "returning" : "first";
    visits.setItem(visitKey, "1");
  } catch {
    // Browsers may block storage. The welcome still works for this page load.
  }
  return visit;
}

export const greetings: Record<Visit, string> = {
  first: "Welcome aboard. Pick a planet to begin.",
  returning: "Welcome back. Where to this time?",
};

export const landings = {
  origin: { greeting: "Approaching Origin, where the journey began.", nod: 0.23, turn: 0.09, salute: 0 },
  nexus: { greeting: "Approaching Nexus. Let’s take a look at the tools on board.", nod: 0.1, turn: -0.31, salute: 0.17 },
  command: { greeting: "Approaching Command, the professional journey.", nod: 0.09, turn: 0.04, salute: 0.65 },
  innovation: { greeting: "Approaching Innovation. Let me show you what’s been built.", nod: -0.11, turn: 0.31, salute: 0.46 },
  discovery: { greeting: "Approaching Discovery. Explore the research archive.", nod: 0.21, turn: 0.18, salute: 0.46 },
  certifications: { greeting: "Approaching Certifications. The flight record is ready.", nod: 0.32, turn: -0.1, salute: 0.32 },
} satisfies Record<Planet, { greeting: string; nod: number; turn: number; salute: number }>;
