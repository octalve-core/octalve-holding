"""Offline retrieval evaluation. Input: JSONL with locale, expected_ids, retrieved_ids.
For unanswerable questions use expected_ids=[] and retrieved_ids=[] only if abstained.
No external dependencies and no customer conversations are required."""
import json
import sys
from collections import defaultdict

def evaluate(rows):
    groups = defaultdict(list)
    for row in rows:
        expected = set(row["expected_ids"])
        retrieved = row["retrieved_ids"][:5]
        found = expected.intersection(retrieved)
        recall = len(found) / len(expected) if expected else None
        rr = next((1/(i+1) for i, item in enumerate(retrieved) if item in expected), 0)
        for key in ("all", row.get("locale", "unknown")):
            groups[key].append((recall, rr if expected else None, not retrieved if not expected else None))
    report = {}
    for key, results in groups.items():
        metrics = {}
        for i, metric in enumerate(("recall@5", "mrr@5", "abstention_accuracy")):
            values = [r[i] for r in results if r[i] is not None]
            metrics[metric] = round(sum(values)/len(values), 4) if values else None
        report[key] = {"count": len(results), **metrics}
    return report

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        rows = [json.loads(line) for line in f if line.strip()]
    print(json.dumps(evaluate(rows), indent=2, ensure_ascii=False))
