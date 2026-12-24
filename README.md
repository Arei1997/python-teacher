# Python Teacher

A small browser course for learning Python from zero. It looks like a code editor, with notes beside the code. You write Python to build a model that guesses the next word, which is the core idea behind large language models.

## Play it

The course needs to be served as a web page. Opening `index.html` straight from the folder won't start Python. If you have Python installed, run this in the folder:

```
python -m http.server
```

Then open http://localhost:8000 in a browser. You need an internet connection, because the page loads [Brython](https://brython.info) (Python that runs in the browser) and its fonts from the web.

It also works on GitHub Pages: in the repository's settings, open Pages and choose the `main` branch.

## What you learn

| Lesson | Topics |
| --- | --- |
| 1. First words | `print`, variables, lists, loops, `if`, picking at random, a first text generator |
| 2. Counting and chance | dictionaries, counting, probability, functions, fixing a bug, temperature |
| 3. Look further back | slices, looking for pairs, writing whole functions, why counting runs out, backing off |

Each lesson has seven levels, with hints and mistakes explained in plain English. The expected output is shown beside your own, so you know what to aim for without seeing the code.

From lesson 3, a level is split into steps. A new idea gets all six: remember, predict, watch, build, write and use it. A level that practises something you know gets fewer.

## Explain any code

The notes panel beside the code follows you:

- **Click** a line to get it in plain English and pseudocode, and to see where its result is used again.
- **Point** at a piece of code to see what it does and what the computer does step by step.
- **Highlight** several lines to see what they do together.

## Files

- `index.html`: the page, the code editor and the Python runner
- `lessons.js`: lessons 1 and 2, with each level's text, starter code, check, hints and answer, and the list of all lessons
- `lesson3.js`: lesson 3, with the extra parts its steps need
- `traces.js`: what every line does in the Watch steps, made by `tests/make_traces.py`
- `explain.js`: the explanations, plain English and pseudocode
- `tests/check.js`: checks that every line in the lessons can be explained (`node tests/check.js`)
- `tests/make_traces.py`: runs the lesson programs and records them for the Watch steps (`python tests/make_traces.py`)

To add a level, add an entry to a lesson file and run the check. If it has a Watch step, run `tests/make_traces.py` too. It tells you if anything new needs an explanation in `explain.js`.

## Good to know

- Progress is saved in your browser only.
- The "Ask Claude" box appears only when the course runs as a Claude artifact. Everything else works without it.
