/**
 * Passed lessons get a check mark, the same way as the other trainers of EduProstir (edu-cad `src/lib/edu/solved.ts`).
 *
 * A guest keeps the marks only in this browser. A student who signed in on the site keeps a list in the browser and the
 * same list in the account (`/api/student/trainer-solved`), so the class teacher sees the lessons. The list of a guest
 * does not go to the account: on a school computer it is not the work of the student who signs in later.
 */

const API = "/api/student/";
const TRAINER = "video";
const DONE_KEY = "edu-video-done";
/** A slow server does not hold the lesson list longer than this. */
const ACCOUNT_WAIT_MS = 3000;
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,79}$/;
const STUDENT_ID_PATTERN = /^[0-9a-f-]{36}$/;

let studentId: string | null = null;

const isValidId = (value: unknown): value is string => typeof value === "string" && ID_PATTERN.test(value);

function doneKey(): string {
  return studentId ? `${DONE_KEY}:${studentId}` : DONE_KEY;
}

export function loadDone(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(doneKey()) ?? "[]");
    return Array.isArray(value) ? value.filter(isValidId) : [];
  } catch {
    return [];
  }
}

function saveDone(done: readonly string[]): void {
  try {
    localStorage.setItem(doneKey(), JSON.stringify(done));
  } catch {
    // A private window or a blocked storage: the lesson is passed, only the list has no check mark.
  }
}

function sendDone(ids: readonly string[]): void {
  if (!studentId || ids.length === 0) return;
  fetch(`${API}trainer-solved`, {
    method: "PUT",
    credentials: "same-origin",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ trainer: TRAINER, solved: ids }),
  }).catch(() => {
    // No network: the lesson stays in this browser and goes to the account when the page opens next time.
  });
}

export function markDone(id: string): void {
  if (!isValidId(id)) return;
  const done = loadDone();
  if (!done.includes(id)) saveDone([...done, id]);
  sendDone([id]);
}

async function getJson(path: string): Promise<unknown> {
  try {
    const response = await fetch(API + path, { credentials: "same-origin" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function field(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null && key in value ? Reflect.get(value, key) : undefined;
}

/** A signed-in student: join the list of this browser with the account. A guest, an adult or no network: nothing. */
async function syncWithAccount(): Promise<void> {
  const id = field(await getJson("profile"), "id");
  if (typeof id !== "string" || !STUDENT_ID_PATTERN.test(id)) return;
  studentId = id;
  const all = await getJson("trainer-solved");
  if (!Array.isArray(all)) return;
  const mine: unknown = all.find((item: unknown) => field(item, "trainer") === TRAINER);
  const solved = field(mine, "solved");
  const server = Array.isArray(solved) ? solved.filter(isValidId) : [];
  const local = loadDone();
  const onlyLocal = local.filter((lessonId) => !server.includes(lessonId));
  saveDone([...server, ...onlyLocal]);
  sendDone(onlyLocal);
}

let sync: Promise<void> | null = null;

/** Finds the signed-in student once per page. A slow server does not hold the page longer than a few seconds. */
export function syncInTime(): Promise<void> {
  sync ??= Promise.race([syncWithAccount(), new Promise<void>((resolve) => setTimeout(resolve, ACCOUNT_WAIT_MS))]);
  return sync;
}

/** Marks the lesson when the account is known, so a signed-in student also gets the mark in the account. */
export function markDoneAfterSync(id: string): void {
  void syncInTime().then(() => markDone(id));
}
