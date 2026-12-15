import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const queues = new Map<string, Promise<unknown>>();

/**
 * Runs `fn` against the parsed contents of a JSON file under an in-process lock,
 * then atomically writes the result back. Used only by the local test drivers.
 */
export function withJsonFile<D extends object, T>(
  file: string,
  init: () => D,
  fn: (data: D) => T | Promise<T>,
  write = true,
): Promise<T> {
  const previous = queues.get(file) ?? Promise.resolve();
  const next = previous.then(async () => {
    let data: D;
    try {
      data = { ...init(), ...(JSON.parse(await readFile(file, "utf8")) as Partial<D>) };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      data = init();
    }
    const result = await fn(data);
    if (write) {
      await mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
      await writeFile(tmp, JSON.stringify(data));
      await renameWithRetry(tmp, file);
    }
    return result;
  });
  queues.set(file, next.catch(() => undefined));
  return next;
}

/** On Windows, antivirus or indexing can briefly lock the target; retry like graceful-fs does. */
async function renameWithRetry(from: string, to: string): Promise<void> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      await rename(from, to);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (attempt >= 20 || (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10 + attempt * 10));
    }
  }
}
