# -*- coding: utf-8 -*-
"""
Master Aggregator for Enriched Solutions across all four pedagogical streams.
Combines:
- Stream 1: Middle School 4AM & 1AS Foundations (enriched_solutions_stream1.py)
- Stream 2: 2AS Calculus, Sequences & Applied Math (enriched_solutions_stream2.py)
- Stream 3: 3AS Analysis, Exp & Log Functions (enriched_solutions_stream3.py)
- Stream 4: 3AS Complex Numbers, Probability & Geometry (enriched_solutions_stream4.py)
"""

try:
    from .enriched_solutions_stream1 import ENRICHED_STREAM1
except ImportError:
    try:
        from tools.remediation.enriched_solutions_stream1 import ENRICHED_STREAM1
    except ImportError:
        ENRICHED_STREAM1 = {}

try:
    from .enriched_solutions_stream2 import ENRICHED_STREAM2
except ImportError:
    try:
        from tools.remediation.enriched_solutions_stream2 import ENRICHED_STREAM2
    except ImportError:
        ENRICHED_STREAM2 = {}

try:
    from .enriched_solutions_stream3 import ENRICHED_STREAM3
except ImportError:
    try:
        from tools.remediation.enriched_solutions_stream3 import ENRICHED_STREAM3
    except ImportError:
        ENRICHED_STREAM3 = {}

try:
    from .enriched_solutions_stream4 import ENRICHED_STREAM4
except ImportError:
    try:
        from tools.remediation.enriched_solutions_stream4 import ENRICHED_STREAM4
    except ImportError:
        ENRICHED_STREAM4 = {}

ENRICHED_SOLUTIONS: dict[str, str] = {
    **ENRICHED_STREAM1,
    **ENRICHED_STREAM2,
    **ENRICHED_STREAM3,
    **ENRICHED_STREAM4,
}
