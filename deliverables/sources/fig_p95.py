"""Figure: mean vs p95 latency for every k6 audio run (from results/benchmark/load)."""
import json, glob, sys
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
REPO, OUT = sys.argv[1], sys.argv[2]
SURF, TXT, TXT2, MUTED, GRID, AXIS = "#fcfcfb", "#0b0b0b", "#52514e", "#898781", "#e1e0d9", "#c3c2b7"
BLUE, ORANGE = "#2a78d6", "#eb6834"
plt.rcParams.update({"figure.facecolor": SURF, "axes.facecolor": SURF, "font.family": "DejaVu Sans", "font.size": 9.5,
    "axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": AXIS, "axes.grid": True, "axes.grid.axis": "y",
    "grid.color": GRID, "grid.linewidth": 0.6, "xtick.color": MUTED, "ytick.color": MUTED, "xtick.labelcolor": TXT2,
    "ytick.labelcolor": TXT2, "axes.labelcolor": TXT2, "legend.frameon": False})
runs = []
for f in glob.glob(f"{REPO}/results/benchmark/load/*.json"):
    d = json.load(open(f))
    if not d["tag"].startswith("k6-audio"): continue
    m = d["metrics"]; runs.append((m["target_rps"], m["latency_avg_s"], m["latency_p95_s"]))
runs.sort()
fig, ax = plt.subplots(figsize=(10, 4.2), dpi=200)
off = {}
for rps, avg, p95 in runs:
    k = off.get(rps, 0); off[rps] = k + 1
    x = rps + (k - 1) * 0.07
    ax.plot([x, x], [avg, p95], color=GRID, lw=1.2, zorder=1)
    ax.scatter([x], [avg], s=28, color="white", edgecolor=BLUE, lw=1.4, zorder=3)
    ax.scatter([x], [p95], s=28, color=BLUE, zorder=3)
ax.axhline(5, color=TXT2, lw=1.1)
ax.text(0.42, 5.25, "SLO: p95 < 5 s", color=TXT2, fontsize=8.5)
ax.annotate("At 2.5 req/s, one run has a mean of 4.8 s (meets the target)\nbut a p95 of 7.8 s: 1 request in 20 waits longer than 7.8 s",
            xy=(2.55, 7.8), xytext=(0.95, 10.2), fontsize=8.5, color=TXT,
            arrowprops=dict(arrowstyle="-", color=MUTED, lw=0.8))
ax.scatter([], [], s=28, color="white", edgecolor=BLUE, lw=1.4, label="mean latency of a run")
ax.scatter([], [], s=28, color=BLUE, label="p95 latency of the same run")
ax.legend(loc="upper left", fontsize=8.5)
ax.set_xticks([0.5, 1.0, 1.5, 2.0, 2.5, 3.0])
ax.set_xlabel("Arrival rate sent by k6 (requests per second, constant)")
ax.set_ylabel("Latency (s)")
ax.set_ylim(0, 17)
fig.suptitle("Near saturation, the mean hides what the slowest users see", x=0.06, ha="left", fontsize=12.5, fontweight="bold", color=TXT, y=0.98)
fig.text(0.06, 0.885, "Audio on the RTX 3070 Laptop, every k6 run (3 per step, 60 s each). Source: results/benchmark/load.", fontsize=8.5, color=MUTED)
fig.subplots_adjust(left=0.06, right=0.98, top=0.83, bottom=0.13)
fig.savefig(OUT)
print("saved", OUT)
