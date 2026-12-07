# -*- coding: utf-8 -*-
"""3AS Curriculum Enrichment Aggregate (51 Exercises total across Management & Economics, Literary, and Scientific compound BAC models)."""

from tools.enrichment.enrich_3as_part1 import EXERCISES_3AS_P1
from tools.enrichment.enrich_3as_part2 import EXERCISES_3AS_P2

EXERCISES_3AS = EXERCISES_3AS_P1 + EXERCISES_3AS_P2

if __name__ == "__main__":
    print(f"Total 3AS exercises: {len(EXERCISES_3AS)}")
