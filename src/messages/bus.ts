// Jedna droga rozsyłania zdarzeń Yoinka (ZDARZENIA, D-0063): w części dodatku słuchacze dostają zdarzenie od razu,
// w kolejności publikacji, a do innych części idzie ono typowaną wiadomością według zasięgu z `EVENT_REACH`:
// do stron dodatku kanałem BroadcastChannel, do tła i stron przez `runtime.sendMessage`. Jedna kopia na kontekst.
import { EVENT_REACH, type EventKind, type EventOf, type YoinkEvent } from './events';

/** Wiadomość ze zdarzeniem między częściami dodatku; `chain` liczy ogniwa łańcucha reakcji. */
export interface EventMessage {
  readonly type: 'event';
  readonly chain: number;
  readonly event: YoinkEvent;
}

/** Każda wiadomość między częściami dodatku. */
export type Message = EventMessage;

/** Kanał stron dodatku; ma go każda strona tego samego dodatku, i tylko ona. */
const PAGES_CHANNEL = 'yoink-pages';
/** Łańcuch reakcji dłuższy niż tyle ogniw to cykl i zostaje przerwany (ZDARZENIA). */
const MAX_CHAIN = 8;
/** Odmowa Firefoksa, gdy żadna inna część dodatku nie słucha, np. tło publikuje przy zamkniętych stronach. */
const NO_RECEIVER = 'Receiving end does not exist';

type Listener = (event: YoinkEvent) => void;

/** Stan drogi zdarzeń jednego kontekstu JavaScriptu. */
interface Bus {
  readonly listeners: Map<EventKind, Set<Listener>>;
  chain: number;
  channel: BroadcastChannel | null;
  listening: boolean;
}

/** Woła każdego słuchacza; wyjątek jednego trafia do konsoli i nie zatrzymuje pozostałych (ZDARZENIA). */
export function deliver<Argument>(listeners: Iterable<(argument: Argument) => void>, argument: Argument): void {
  for (const listener of [...listeners]) {
    try {
      listener(argument);
    } catch (error) {
      reportError(error);
    }
  }
}

/** Czy wartość to wiadomość Yoinka ze zdarzeniem znanego rodzaju. */
export function isMessage(value: unknown): value is Message {
  if (typeof value !== 'object' || value === null) return false;
  const { type, chain, event } = value as Partial<Record<keyof EventMessage, unknown>>;
  if (type !== 'event' || typeof chain !== 'number' || typeof event !== 'object' || event === null) return false;
  const { kind } = event as { kind?: unknown };
  return typeof kind === 'string' && Object.hasOwn(EVENT_REACH, kind);
}

// Jedna kopia na kontekst, także gdy moduł trafi do dwóch paczek skryptów na tej samej stronie.
const BUS: unique symbol = Symbol.for('yoink.eventBus');

function bus(): Bus {
  const realm = globalThis as typeof globalThis & { [BUS]?: Bus };
  realm[BUS] ??= { listeners: new Map(), chain: 0, channel: null, listening: false };
  return realm[BUS];
}

function deliverHere(state: Bus, event: YoinkEvent, chain: number): void {
  const listeners = state.listeners.get(event.kind);
  if (listeners === undefined || listeners.size === 0) return;
  const outer = state.chain;
  state.chain = chain;
  try {
    deliver(listeners, event);
  } finally {
    state.chain = outer;
  }
}

function receive(message: unknown): void {
  if (isMessage(message)) deliverHere(bus(), message.event, message.chain);
}

function pagesChannel(state: Bus): BroadcastChannel {
  if (state.channel === null) {
    // Kanał nie doręcza wiadomości nadawcy, więc każda strona dostaje zdarzenie dokładnie raz.
    state.channel = new BroadcastChannel(PAGES_CHANNEL);
    state.channel.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
      receive(data);
    });
  }
  return state.channel;
}

/**
 * Słucha zdarzeń z innych części dodatku przez `runtime.onMessage`; tło woła to na najwyższym poziomie skryptu,
 * synchronicznie, żeby wiadomość, która je obudziła, miała już słuchacza (RZ-03).
 */
export function listenForEvents(): void {
  const state = bus();
  if (state.listening) return;
  state.listening = true;
  // Słuchacz nie odpowiada, więc nie zatrzymuje odpowiedzi na wiadomości, które nie są zdarzeniami.
  browser.runtime.onMessage.addListener((message: unknown) => {
    receive(message);
  });
}

/** Publikuje zdarzenie: słuchacze tej części dostają je od razu, a inne części według zasięgu zdarzenia. */
export function publish(event: YoinkEvent): void {
  const state = bus();
  const chain = state.chain + 1;
  if (chain > MAX_CHAIN) {
    reportError(new Error(`Przerwano cykl reakcji na ${event.kind} po ${String(MAX_CHAIN)} ogniwach`));
    return;
  }
  deliverHere(state, event, chain);
  const message: EventMessage = { type: 'event', chain, event };
  switch (EVENT_REACH[event.kind]) {
    case 'local':
      return;
    case 'pages':
      pagesChannel(state).postMessage(message);
      return;
    case 'addon':
      browser.runtime.sendMessage(message).catch((error: unknown) => {
        if (!(error instanceof Error && error.message.includes(NO_RECEIVER))) reportError(error);
      });
  }
}

/** Słuchacz zdarzeń jednego rodzaju w tej części dodatku; zwraca funkcję, która go odłącza. */
export function subscribe<Kind extends EventKind>(kind: Kind, listener: (event: EventOf<Kind>) => void): () => void {
  const state = bus();
  if (EVENT_REACH[kind] === 'pages') pagesChannel(state);
  const listeners = state.listeners.get(kind) ?? new Set<Listener>();
  state.listeners.set(kind, listeners);
  // Zdarzenie o tej nazwie ma zawsze ten typ, bo słuchacze leżą w zbiorze swojego rodzaju.
  const typed = listener as Listener;
  listeners.add(typed);
  return () => {
    listeners.delete(typed);
  };
}
