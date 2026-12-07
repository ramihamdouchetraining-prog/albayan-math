# -*- coding: utf-8 -*-
"""
Master index of all 40 Algerian BAC Examination Solutions.
Combines Mathematics, Experimental Sciences, and Technical Mathematics solutions.
"""

from .bac_solutions_se import SOLUTIONS_SE
from .bac_solutions_tm import SOLUTIONS_TM
from .bac_solutions_m import SOLUTIONS_M

BAC_SOLUTIONS = {}
BAC_SOLUTIONS.update(SOLUTIONS_SE)
BAC_SOLUTIONS.update(SOLUTIONS_TM)
BAC_SOLUTIONS.update(SOLUTIONS_M)
