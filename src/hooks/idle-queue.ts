export type IdleDeadline = { didTimeout: boolean; timeRemaining: () => number };
type Request = (cb: (d: IdleDeadline) => void) => unknown;

/** Margem mínima do período ocioso para começar mais uma montagem (uma montagem típica leva 20–60 ms). */
const MIN_SLICE = 12;

/**
 * Fila de montagens no ócio: roda as montagens na ordem em que chegaram, várias por período ocioso quando são
 * leves, e cede a vez ao navegador quando o período acaba. Evita juntar a montagem de várias seções numa
 * única tarefa longa (que conta no Total Blocking Time).
 */
export function createIdleQueue(request: Request) {
  const jobs: { fn: () => void; alive: boolean }[] = [];
  let scheduled = false;
  const run = (d: IdleDeadline) => {
    scheduled = false;
    let ranOne = false;
    while (jobs.length) {
      if (ranOne && (d.didTimeout || d.timeRemaining() < MIN_SLICE)) break;
      const job = jobs.shift()!;
      if (!job.alive) continue;
      job.fn();
      ranOne = true;
    }
    if (jobs.length) schedule();
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    request(run);
  };
  return {
    /** Agenda `fn`; devolve a função que a cancela (componente desmontado antes de montar). */
    add(fn: () => void): () => void {
      const job = { fn, alive: true };
      jobs.push(job);
      schedule();
      return () => {
        job.alive = false;
      };
    },
  };
}

type IdleWindow = Window & { requestIdleCallback?: (cb: (d: IdleDeadline) => void, o?: { timeout: number }) => number };

let shared: ReturnType<typeof createIdleQueue> | null = null;

/** Fila compartilhada do navegador (requestIdleCallback com prazo; sem ele, setTimeout curto). */
export function idleQueue() {
  if (!shared) {
    const w = window as IdleWindow;
    shared = createIdleQueue((cb) =>
      w.requestIdleCallback ? w.requestIdleCallback(cb, { timeout: 900 }) : window.setTimeout(() => cb({ didTimeout: true, timeRemaining: () => 0 }), 120),
    );
  }
  return shared;
}
