# -*- coding: utf-8 -*-
"""2AS Curriculum Enrichment Aggregate (87 Exercises total across Scientific, Management, and Literary streams)."""

from tools.enrichment.enrich_2as_part1 import EXERCISES_2AS_P1
from tools.enrichment.enrich_2as_part2 import EXERCISES_2AS_P2
from tools.enrichment.enrich_2as_part3 import EXERCISES_2AS_P3

EXERCISES_2AS = EXERCISES_2AS_P1 + EXERCISES_2AS_P2 + EXERCISES_2AS_P3

if __name__ == "__main__":
    print(f"Total 2AS exercises: {len(EXERCISES_2AS)}")
