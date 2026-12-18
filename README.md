# mldata

Project-based data science and machine learning learning studio, built from my IE 5331 credit card default classification project (UCI "Default of Credit Card Clients", 30,000 clients).

## What is here

| Path | What it is |
|---|---|
| `index.html` | The learning studio: project map, re-run evidence, 16-lesson path, Lesson 1 with labs, quiz and a Colab task. Single self-contained page. |
| `analysis/verify.py` | Script that re-runs the notebook's pipeline and adds read-only checks. |
| `analysis/verified_results.json` | Output of that script (17 Dec 2026; Python 3.13, scikit-learn 1.9.1, seed 42). |
| `instructions/` | The instruction pack the studio follows (AGENTS.md and companions). |

## Run

Open `index.html` in a browser. Progress is kept in that browser only; use the Export button on the Progress tab to keep a copy.

To reproduce the numbers, download the dataset from the [UCI repository](https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients), save it as CSV with its two header lines, then:

```
python analysis/verify.py "default of credit card clients.csv" out.json
```

The original notebook and the dataset file are not in this repository.

## Status

Lesson 1 is built. Lessons 2 to 16 are queued and are built one at a time.
