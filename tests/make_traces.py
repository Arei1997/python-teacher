"""Runs the lesson programs that have a Watch step and records what every line does.

Writes traces.js. Run it again after changing a program in lesson3.js:
    python tests/make_traces.py
With --check it only reports whether traces.js and the printed answers are up to date.
"""
import contextlib, io, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LEVELS = json.loads(subprocess.check_output(["node", "-e", """
console.log(JSON.stringify(require('./lessons.js').flatMap(x => x.L).filter(l => l.prog)
  .map(l => ({f: l.f, prog: l.prog, out: l.out, watch: l.steps.includes('Watch')}))))"""], cwd=ROOT))
SKIP = ("__name__", "__builtins__")


def record(src):
    """Return (steps, printed text). A step says which line ran and what each name held afterwards."""
    lines, events, out = src.split("\n"), [], io.StringIO()

    def shown(frame):
        scope = {**frame.f_globals, **frame.f_locals}
        return {k: repr(v) for k, v in scope.items() if k not in SKIP and not callable(v)}

    def tracer(frame, kind, arg):
        if frame.f_code.co_filename != "level.py":
            return None
        if kind != "call":
            scope = {**frame.f_globals, **frame.f_locals}
            value = lambda code: eval(code, dict(scope))
            events.append(dict(kind=kind, n=frame.f_lineno - 1, who=id(frame), v=shown(frame), out=out.getvalue(), look=look(lines[frame.f_lineno - 1], value) if kind == "line" else None))
        return tracer

    with contextlib.redirect_stdout(out):
        code = compile(src, "level.py", "exec")
        sys.settrace(tracer)
        try:
            exec(code, {"__name__": "__main__"})
        finally:
            sys.settrace(None)
    return steps(lines, events, out.getvalue()), out.getvalue().strip()


def look(line, value):
    """Work out the interesting parts of a line just before it runs."""
    seen = {}
    if m := re.search(r"words\[([^\]]+):([^\]]+)\]", line):
        seen["at"] = [value(m[1]), value(m[2])]
    if m := re.search(r"words\[(i \+ \w+)\]", line):
        seen["next"] = value(m[1])
    if m := re.match(r"\s*if (.+) == (.+):", line):
        seen["left"], seen["right"] = repr(value(m[1])), repr(value(m[2]))
        seen["yes"] = value(m[1]) == value(m[2])
    if m := re.match(r"\s*return (.+)", line):
        seen["back"] = repr(value(m[1]))
    if m := re.match(r"\s*(?:\w+)\.append\((.+)\)|\s*print\((.+)\)", line):
        seen["call"] = "count_after(" in line
    return seen


def steps(lines, events, printed):
    result, at, waiting = [], None, None
    ran = [e for e in events if e["kind"] == "line"]
    for i, e in enumerate(ran):
        line, text, k = lines[e["n"]], lines[e["n"]].strip(), e["look"]
        later = next((x for x in events[events.index(e) + 1:] if x["who"] == e["who"]), None)
        after = later["v"] if later else e["v"]
        changed = [n for n in after if after[n] != e["v"].get(n)]
        step = {"l": e["n"], "v": after, "c": changed}
        if "at" in k:
            at = k["at"]
        if text.startswith("for "):
            var, turning = text.split()[1], bool(changed) or (later and later["n"] == e["n"] + 1 and later["kind"] == "line")
            step["t"] = f"Next turn of the loop. {var} is now {after[var]}." if turning else "There are no more positions to visit, so the loop is over."
            at = None
        elif text.startswith("if "):
            step["t"] = f"Is {k['left']} the same as {k['right']}? " + ("Yes, so go inside." if k["yes"] else "No, so skip the lines inside.")
        elif text.startswith("def "):
            step["t"] = "Python stores this function under its name. The lines inside have not run yet."
        elif text.startswith("return "):
            step["t"], step["c"] = f"Leave the function and hand back {k['back']}.", []
        elif k.get("call"):
            step.update(t="This line needs an answer from count_after first, so Python jumps up to the function.", v=e["v"], c=[], o="")
            waiting = {"l": e["n"], "v": after, "c": [], "t": f"The answer has arrived. Python prints {printed.strip()}.", "o": printed.strip()}
        elif text.startswith("print("):
            step["t"] = f"Python prints {later['out'][len(e['out']):].strip()}."
        elif " = " in text and changed:
            step["t"] = f"{changed[0]} now holds {after[changed[0]]}."
        else:
            name = text.split(" = ")[0]
            step["t"] = f"{name} holds {after.get(name)} again."
        if "counts[follower] =" in text:
            step["t"] = f"Add 1 for the follower. counts now holds {after['counts']}."
        if at:
            step["at"] = at
        if "next" in k:
            step["x"] = k["next"]
        if later and later["out"].strip() and "o" not in step:
            step["o"] = later["out"].strip()
        if not step.get("o"):
            step.pop("o", None)
        result.append(step)
    if waiting:
        result.append(waiting)
    return result


traces, wrong = {}, []
for level in LEVELS:
    result, printed = record(level["prog"]) if level["watch"] else (None, None)
    if not level["watch"]:
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            exec(level["prog"], {"__name__": "__main__"})
        printed = out.getvalue().strip()
    if printed != level["out"]:
        wrong.append(f"{level['f']}: prints {printed!r}, but the lesson says {level['out']!r}")
    if result:
        traces[level["f"]] = result

# Every level shows what its finished code prints. Levels with a note (gn) are random or use the learner's own text.
for level in json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./lessons.js').flatMap(x => x.L).map(({f, goal, gn, a}) => ({f, goal, gn, a}))))"], cwd=ROOT)):
    if not level.get("goal"):
        wrong.append(f"{level['f']}: does not say what it should print")
    elif not level.get("gn"):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            exec(level["a"], {"__name__": "__main__"})
        if out.getvalue().strip() != level["goal"]:
            wrong.append(f"{level['f']}: the answer prints {out.getvalue().strip()!r}, but the lesson shows {level['goal']!r}")

text = "// Made by tests/make_traces.py. Each step: l line, v what every name holds, c what changed, t note, at slice, x next word, o printed so far\nconst TRACES=" + json.dumps(traces, separators=(",", ":")) + ";\nif(typeof module!=='undefined')module.exports=TRACES;\n"
target = ROOT / "traces.js"
if "--check" in sys.argv:
    if not target.exists() or target.read_text() != text:
        wrong.append("traces.js is out of date. Run python tests/make_traces.py")
else:
    target.write_text(text)
if wrong:
    sys.exit("\n".join(wrong))
print("Traces and printed answers match the lessons.")
