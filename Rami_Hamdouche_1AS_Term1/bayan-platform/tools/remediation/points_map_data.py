# -*- coding: utf-8 -*-
"""
Standardized point assignments for the 231 exercises with empty points (points: "")
in asatida/data/exercises.json according to official Algerian examination scales.
"""

DOC_POINTS_MAP = {
    # 4AM (BEM examination scale: 3/3.5/5/8)
    "4am-serie-pgcd-joudhour": ["3.5", "3.5", "5", "8"],
    "4am-serie-maaalim-ashiaa": ["3.5", "3.5", "5", "8"],
    "4am-serie-dawal-wadaiyat": ["3.5", "3.5", "5", "8"],
    "4am-serie-pythagore-thales": ["3", "3", "3.5", "3.5", "3.5", "3.5"],

    # 1AS (Trimester 1 & 2 series: 3 to 6 points)
    "1as-serie-ashiaa": ["3", "3", "3", "3", "3", "4", "4"],
    "1as-serie-dawal-marjiya": ["4", "4", "4", "4", "4", "6"],
    "1as-serie-hissab-mothallathat": ["4", "4", "4", "5", "6"],
    "1as-serie-ihsa-wasfi": ["4", "4", "4", "5", "4"],

    # 2AS (Series: 3 to 5 points)
    "2as-serie-ishtiqaq": ["3", "3", "3", "3", "4", "4", "5"],
    "2as-serie-mutatalyat": ["3", "3", "3", "3", "4", "4", "5"],

    # 3AS Namadhij (Standard BAC examination models: 4.5/5 for components, 7 for analysis)
    "3as-namadhij-func": ["7", "7", "7", "7"],
    "3as-namadhij-seq": ["5", "5", "5", "4.5", "5"],
    "3as-namadhij-cplx": ["5", "5", "5", "5"],
    "3as-namadhij-exp": ["7", "7", "7", "7"],
    "3as-namadhij-log": ["7", "7", "7", "7", "7"],
    "3as-namadhij-geom": ["5", "5", "5", "5", "5", "5"],
    "3as-namadhij-int": ["5", "5", "5", "5"],
    "3as-namadhij-prob": ["5", "5", "5", "5"],

    # 3AS Series
    "3as-serie-mourakkaba": ["4", "4", "4", "5", "4", "5", "5"],
    "3as-serie-ousiya-log": ["4", "4", "4", "4", "5", "5", "6"],
    "3as-serie-ihtimalat": ["4", "4", "4", "4", "5"],
    "3as-serie-tahdir-bac": ["4", "4", "4", "5", "5", "6"],

    # 3AS Question Bank Units
    "3as-bank-u00": ["4", "4", "4", "4", "4", "4"],
    "3as-bank-u04": ["5", "5", "7", "7", "5", "5", "5", "5"],
    "3as-bank-u05": ["5", "5", "7", "7", "5", "5", "5", "5"],
    "3as-bank-u06-1": ["4", "4", "5", "5", "5", "6", "6"],
    "3as-bank-u06-2": ["4", "5", "5", "5", "5", "6", "6", "6"],
    "3as-bank-u06-3": ["4", "4", "5", "5", "5", "6", "6", "6", "7"],
    "3as-bank-u08": ["5", "5", "5", "5", "5", "6", "7"],
    "3as-bank-u09-1": ["4.5", "4.5", "5", "5", "5", "5", "6", "7"],
    "3as-bank-u09-2": ["4.5", "4.5", "5", "5", "5", "5", "6", "7"],
    "3as-bank-u10-1": ["4.5", "4.5", "5", "5", "5", "5", "5", "5"],
    "3as-bank-u10-2": ["4.5", "4.5", "5", "5", "5", "5", "5", "5"],
    "3as-bank-u11": ["4.5", "4.5", "5", "5", "5", "5", "5", "5", "5", "6"],
    "3as-bank-u12-1": ["4.5", "4.5", "5", "5", "5", "5", "5", "5"],
    "3as-bank-u12-2": ["4.5", "4.5", "5", "5", "5", "5", "5", "5", "5", "5", "5", "6"],
}

def get_standardized_point(doc_id: str, n: int, current_pts: str) -> str:
    """Returns standardized points string for exercise if current_pts is empty."""
    if current_pts and current_pts.strip():
        return current_pts.strip()
    if doc_id in DOC_POINTS_MAP:
        pts_list = DOC_POINTS_MAP[doc_id]
        if 1 <= n <= len(pts_list):
            return pts_list[n - 1]
    # Fallback default
    return "4"
