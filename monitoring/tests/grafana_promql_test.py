"""Require every dashboard expression to produce samples on representative data."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

dashboard = json.loads(Path(sys.argv[1]).read_text())
series = json.loads(Path(sys.argv[2]).read_text())


def expressions(obj):
    if isinstance(obj, dict):
        if "expr" in obj:
            yield obj["expr"]
        for value in obj.values():
            yield from expressions(value)
    elif isinstance(obj, list):
        for item in obj:
            yield from expressions(item)


queries = [{"expr": f"count({expr}) > bool 0", "eval_time": "10m",
            "exp_samples": [{"labels": "{}", "value": 1}]}
           for expr in expressions(dashboard)]
assert queries, "No dashboard queries found"
with tempfile.NamedTemporaryFile(mode="w", suffix=".yml") as test:
    json.dump({"evaluation_interval": "1m", "tests": [
        {"interval": "1m", "input_series": series, "promql_expr_test": queries}
    ]}, test)
    test.flush()
    subprocess.run(["promtool", "test", "rules", test.name], check=True)
