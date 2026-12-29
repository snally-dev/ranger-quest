// Only the worker knows the complete file list for its own release.
export function checkOfflineCache(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const timer = window.setTimeout(() => finish(false), 15000);
    function finish(ready: boolean) {
      window.clearTimeout(timer);
      port1.close();
      resolve(ready);
    }
    port1.onmessage = (event) => finish(event.data === true);
    try {
      worker.postMessage("ranger-quest:check-cache", [port2]);
    } catch {
      finish(false);
    }
  });
}
