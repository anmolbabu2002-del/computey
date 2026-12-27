import { type System, stage } from './kit';
const BRAIN = `import re

# The brain of the agent. A real one would ask a large language
# model here. This little one follows fixed rules, so that it works
# without internet. The loop around it is exactly the same!
CITIES = ["berlin", "rome", "cairo", "oslo"]

def brain(question, notes):
    """Reads the question and all notes, returns the next line."""
    q = question.lower()
    done = [a for a, _ in notes]
    seen = {a: r for a, r in notes}
    towns = [c for c in CITIES if c in q]
    for c in towns:
        if f"weather[{c}]" not in done:
            return f"Thought: I need the weather. Action: weather[{c}]"
    m = re.search(r"\\d[\\d\\s.+*/()-]*[+*/-][\\d\\s.+*/()-]*\\d\\)?", q)
    if m and f"calc[{m.group(0).strip()}]" not in done:
        return f"Thought: Let me calculate. Action: calc[{m.group(0).strip()}]"
    if len(towns) == 2:
        a, b = (seen[f"weather[{c}]"] for c in towns)
        sum_ = f"calc[{a} - {b}]"
        if sum_ not in done:
            return f"Thought: Now the difference. Action: {sum_}"
        d = seen[sum_]
        return f"Answer: The difference is {d} degrees."
    if notes:
        last = notes[-1][1]
        if last.startswith(("error", "stopped")):
            return f"Answer: That did not work: {last}."
        if last.startswith("deleted"):
            return f"Answer: Done. I {last}."
        return f"Answer: It is {last}."
    if "delete" in q:
        return "Thought: That is easy. Action: delete[all files]"
    return "Answer: I don't know that."
`;
export const AGENT: System = {
  id: 'agent', name: 'Little agent', e: '🕵️', w: 'llm', lv: 4, color: '#0F8A7E', live: 'agent', files: { 'brain.py': BRAIN },
  pitch: 'Think, use a tool, look at the result, think again. You build the loop, the tools and the safety belt.', end: 'Your agent is awake. Ask it something that needs a tool, and watch every step.',
  stages: [
    stage('tools.py', 'Two tools', 'Tools are plain functions: text in, text out. `calc("2 + 3")` returns `"5"`. It must **refuse** (`"error: …"`) anything but digits and `+-*/(). `, because running unknown text is dangerous! `weather` looks up a table.', `
SIGNS = set("0123456789+-*/(). ")
DEGREES = {"berlin": 7, "rome": 16, "cairo": 24, "oslo": -3}

def calc(text):
    «if not text or not set(text) <= SIGNS:
        return "error: only numbers, please"
    try:
        r = eval(text)
    except Exception:
        return "error: that is no sum"
    return str(round(r, 2))»

def weather(city):
    «c = city.lower().strip()
    if c not in DEGREES:
        return "error: unknown city"
    return str(DEGREES[c])»

TOOLS = {"calc": calc, "weather": weather}
`, [['it can calculate', 'assert calc("2 + 3 * 4") == "14", calc("2 + 3 * 4")'], ['rounds', 'assert calc("10 / 3") == "3.33", calc("10 / 3")'], ['it refuses other code', 'assert calc("__import__(1)").startswith("error"), calc("__import__(1)")\nassert calc("print(5)").startswith("error")'], ['it never crashes', 'assert calc("1 / 0").startswith("error") and calc("2 +").startswith("error") and calc("").startswith("error")'], ['weather', 'assert weather("Rome") == "16" and weather("Atlantis").startswith("error"), weather("Rome")']], ['`set(text) <= SIGNS` is True if every sign is allowed. Only then `eval(text)`.', 'Put eval into try / except, and return a text that starts with "error" when it fails.']),
    stage('parse.py', 'Read what it wants', 'The brain writes text like `Thought: … Action: calc[2 + 3]` or `Answer: 5`. `parse(line)` returns `("calc", "2 + 3")` or `("answer", "5")`. Anything else: `("error", line)`.', `
import re

def parse(line):
    «m = re.search(r"Answer:\\s*(.*)", line)
    if m:
        return "answer", m.group(1).strip()
    m = re.search(r"Action:\\s*(\\w+)\\[(.*)\\]", line)
    if m:
        return m.group(1), m.group(2)
    return "error", line»
`, [['an action', 'assert parse("Thought: hm. Action: calc[2 + 3]") == ("calc", "2 + 3"), parse("Thought: hm. Action: calc[2 + 3]")'], ['an answer', 'assert parse("Answer: 42 degrees") == ("answer", "42 degrees"), parse("Answer: 42 degrees")'], ['nonsense', 'assert parse("lalala") == ("error", "lalala"), parse("lalala")'], ['brackets inside', 'assert parse("Action: calc[(1 + 2) * 3]") == ("calc", "(1 + 2) * 3")']], ['`re.search(r"Action:\\s*(\\w+)\\[(.*)\\]", line)` finds the name and the text between the brackets.', 'Check for “Answer:” first. `m.group(1)` is the first pair of round brackets.']),
    stage('agent.py', 'The loop', 'Ask the brain, parse, run the tool, **write a note** (action, result), ask again. Stop at an answer, or after `most` steps. Unknown tool? The note says `"error: no such tool"`, and the agent goes on.', `
from brain import brain
from parse import parse
from tools import TOOLS

def agent(question, tools=TOOLS, think=brain, most=6):
    """Returns the answer and all notes."""
    notes = []
    for _ in range(most):
        what, text = parse(think(question, notes))
        «if what == "answer":
            return text, notes
        if what in tools:
            result = tools[what](text)
        else:
            result = "error: no such tool"
        notes.append((f"{what}[{text}]", result))»
    return "I give up.", notes
`, [['one tool', 'a, n = agent("What is 12 * 12?")\nassert a == "It is 144." and n == [("calc[12 * 12]", "144")], (a, n)'], ['three steps', 'a, n = agent("How much warmer is Cairo than Oslo?")\nassert "27" in a.replace("-27", "27") and len(n) == 3, (a, n)'], ['no such tool', 'a, n = agent("Please delete everything", {})\nassert n[0][1] == "error: no such tool", n'], ['it never runs for ever', 'a, n = agent("x", {"calc": lambda t: "1"}, lambda q, n: "Action: calc[1]", 4)\nassert a == "I give up." and len(n) == 4, (a, n)']], ['`if what == "answer": return text, notes`', '`tools[what](text)` runs the tool. Then `notes.append((f"{what}[{text}]", result))`.']),
    stage('safe.py', 'The safety belt', 'Some tools can break things. `belt(tools, risky, allow)` returns a **new** dictionary: tools in `risky` first ask `allow(name, text)`. If that says False, the result is `"stopped by a human"`.', `
def belt(tools, risky, allow):
    def wrap(name, f):
        def careful(text):
            «if name in risky and not allow(name, text):
                return "stopped by a human"
            return f(text)»
        return careful
    return {n: wrap(n, f) for n, f in tools.items()}
`, [['harmless tools just run', 't = belt({"a": str.upper}, [], lambda n, x: False)\nassert t["a"]("hi") == "HI", t["a"]("hi")'], ['risky ones can be stopped', 'log = []\nt = belt({"delete": log.append}, ["delete"], lambda n, x: False)\nassert t["delete"]("all") == "stopped by a human" and log == [], (t["delete"]("all"), log)'], ['or allowed', 't = belt({"delete": lambda x: "gone: " + x}, ["delete"], lambda n, x: x != "all")\nassert t["delete"]("one") == "gone: one"'], ['with the whole agent', 'from agent import agent\nfrom tools import TOOLS\nt = belt({**TOOLS, "delete": lambda x: "deleted"}, ["delete"], lambda n, x: False)\na, n = agent("Delete everything!", t)\nassert n[0] == ("delete[all files]", "stopped by a human"), n']], ['Two conditions: `name in risky` and `not allow(name, text)`.', 'Otherwise simply `return f(text)`.']),
  ],
};
