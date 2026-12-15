"""Verify routing and inhibition on the rendered config without sending alerts."""
import subprocess
import sys
import yaml

path = sys.argv[1]
with open(path) as source:
    config = yaml.safe_load(source)
assert set(config["route"]["group_by"]) == {"alertname", "severity"}
assert config["inhibit_rules"]
for rule in config["inhibit_rules"]:
    assert 'severity="warning"' in rule["target_matchers"]
    assert 'severity="critical"' in rule["source_matchers"]
    assert "alertname" in rule["equal"]
for labels, receivers in [
    (["severity=critical"], ["pagerduty-critical", "email-critical"]),
    (["severity=warning"], ["slack-warning"]),
    (["severity=drill"], ["drill-receiver"]),
    (["severity=critical", "drill=true"], ["drill-receiver"]),
]:
    subprocess.run(["amtool", "config", "routes", "test", "--config.file=" + path,
                    *["--verify.receivers=" + name for name in receivers], *labels], check=True)
