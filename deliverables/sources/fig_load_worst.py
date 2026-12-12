"""Figure 2 of the report, with the line drawn through the worst p95 of the 3 runs (percentiles are not averaged)."""
import inspect, sys, textwrap
from pathlib import Path
sys.path.insert(0, sys.argv[1])
from src.report import figures, make_figures
src = textwrap.dedent(inspect.getsource(figures.figure_load))
src = src.replace('["latency_p95_s"].mean()', '["latency_p95_s"].max()').replace('"mean of 3 runs"', '"worst run of the 3"')
assert ".max()" in src and "worst run" in src
exec(src, figures.__dict__)
make_figures.save(figures.figure_load(), Path(sys.argv[2]))
print("saved", sys.argv[2])
