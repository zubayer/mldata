/* Module Web Worker that runs learner Python with Pyodide (CPython compiled to WebAssembly).
   One job per message. The page ends a job by terminating this worker (timeout or Cancel), so learner code cannot hang the page.
   Nothing here talks to a server: code and data stay in the browser. */
let pyodide = null;
const HARNESS = `
import sys, io, json, traceback
def __mldata_run(code, tests):
    def _fails(fn):
        try:
            fn()
        except AssertionError:
            return True
        return False
    ns = {"__name__": "__main__", "_src": code, "_fails": _fails}
    buf = io.StringIO(); old = (sys.stdout, sys.stderr); sys.stdout = sys.stderr = buf
    err = None
    try:
        exec(compile(code, "<your code>", "exec"), ns)
    except BaseException as e:
        line = e.lineno if isinstance(e, SyntaxError) else next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename == "<your code>"), None)
        err = {"type": type(e).__name__, "msg": str(e), "line": line}
    finally:
        sys.stdout, sys.stderr = old
    out = buf.getvalue(); ns["_out"] = out
    res = []
    if err is None:
        for desc, expr in tests:
            try:
                ok = bool(eval(expr, ns)); msg = ""
            except BaseException as e:
                ok = False; msg = type(e).__name__ + ": " + str(e)
            res.append({"d": desc, "ok": ok, "msg": msg})
    return json.dumps({"out": out[-6000:], "err": err, "tests": res})
`;
async function boot(url, alt) {
  if (pyodide) return;
  let mod, base = url;
  try { mod = await import(url + "pyodide.mjs"); }      // Pyodide 314 ships as an ES module, so this file runs as a module worker
  catch (e) { if (!alt) throw e; base = alt; mod = await import(alt + "pyodide.mjs"); }   // second address: the npm mirror (core Python only, no numpy/pandas wheels)
  pyodide = await mod.loadPyodide({ indexURL: base });
  pyodide.runPython(HARNESS);
}
onmessage = async e => {
  const m = e.data;
  try {
    postMessage({ type: "status", text: pyodide ? "Starting…" : "Downloading Python (first run only)…" });
    await boot(m.url, m.alt);
    if (m.packages && m.packages.length) { postMessage({ type: "status", text: "Loading " + m.packages.join(", ") + "…" }); await pyodide.loadPackage(m.packages); }
    postMessage({ type: "running" });
    const run = pyodide.globals.get("__mldata_run"), tests = pyodide.toPy(m.tests || []);
    const res = run(m.code, tests); tests.destroy();
    postMessage({ type: "result", data: JSON.parse(res) });
  } catch (err) { postMessage({ type: "fail", error: String((err && err.message) || err) }); }
};
