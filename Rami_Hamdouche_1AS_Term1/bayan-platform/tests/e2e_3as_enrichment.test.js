#!/usr/bin/env node
/* =====================================================================
   منصة البيان — مجموعة اختبارات التحقق الشاملة لإثراء 3AS علوم تجريبية (80 موضوعاً)
   ---------------------------------------------------------------------
   File: Rami_Hamdouche_1AS_Term1/bayan-platform/tests/e2e_3as_enrichment.test.js
   Usage:
     node tests/e2e_3as_enrichment.test.js                  # All Tiers (1-4)
     node tests/e2e_3as_enrichment.test.js --tier 1         # Tier 1: Topic & File Completeness
     node tests/e2e_3as_enrichment.test.js --tier 2         # Tier 2: Class, 40 Paired Designs & murakkab
     node tests/e2e_3as_enrichment.test.js --tier 3         # Tier 3: Hybrid Dedup, SE Taxonomy & Assets
     node tests/e2e_3as_enrichment.test.js --tier 4         # Tier 4: E2E Integration, Composer & Guardrails
     node tests/e2e_3as_enrichment.test.js --self-test      # Validate Tiers 1-4 on baseline + synthetic +/- fixtures
   ===================================================================== */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { execFileSync, spawn, spawnSync } = require('child_process');

const PLATFORM_ROOT = path.resolve(__dirname, '..');
const V12_ROOT = path.resolve(PLATFORM_ROOT, '..', '..');
const BAYAN_EXAMS_DIR = path.join(V12_ROOT, 'bayan-exams');
const TEMPLATES_DIR = path.join(BAYAN_EXAMS_DIR, 'templates');
const LATEX_DIR = path.join(BAYAN_EXAMS_DIR, 'latex');
const CLS_SOURCE_PATH = path.join(LATEX_DIR, 'bayan-exam.cls');
const TOOLS_DIR = path.join(BAYAN_EXAMS_DIR, 'tools');
const CHECK_PTS_PATH = path.join(TOOLS_DIR, 'check_pts.py');
const TEST_COMPOSER_PATH = path.join(TOOLS_DIR, 'test_composer.py');

const ASATIDA_DIR = path.join(PLATFORM_ROOT, 'asatida');
const CLS_SITE_PATH = path.join(ASATIDA_DIR, 'bayan-exam.cls');
const T_DIR = path.join(ASATIDA_DIR, 't');
const X_DIR = path.join(ASATIDA_DIR, 'x');
const CATALOG_PATH = path.join(ASATIDA_DIR, 'data', 'catalog.json');
const EXERCISES_PATH = path.join(ASATIDA_DIR, 'data', 'exercises.json');
const RATIOS_PATH = path.join(X_DIR, '_ratios.json');
const SW_PATH = path.join(PLATFORM_ROOT, 'sw.js');
const NORMEXO_PATH = path.join(PLATFORM_ROOT, 'js', 'normexo.js');

const normexo = require(NORMEXO_PATH);

// ---------------------------------------------------------------------
// Constants & Contracts (verified against repo baselines)
// ---------------------------------------------------------------------
const EXPECTED_CLS_SIZE = 40379;
const EXPECTED_CLS_SHA256 = 'f30939b7052a30a6386508d3a80b2aafc3a8b31c00277d6357903ba13f848445';

const PROTECTED_FILES = [
  { label: 'bayan-exams/latex/bayan-exam.cls', abs: CLS_SOURCE_PATH, size: EXPECTED_CLS_SIZE, sha256: EXPECTED_CLS_SHA256 },
  { label: 'bayan-platform/asatida/bayan-exam.cls', abs: CLS_SITE_PATH, size: EXPECTED_CLS_SIZE, sha256: EXPECTED_CLS_SHA256 },
  { label: 'bayan-platform/4am.html', abs: path.join(PLATFORM_ROOT, '4am.html'), size: 6149, sha256: 'a726cc728b1519fedaccab1bfc19c5b6c8eed98aca6305b0a64dc2f99afb2fdd' },
  { label: 'bayan-platform/admin.html', abs: path.join(PLATFORM_ROOT, 'admin.html'), size: 4350, sha256: '686d325681d8e0228b245b1b34735e4c67ffe0e42c580a284252ad562bbb83ac' },
];

const PROTECTED_TREES = [
  { label: 'Rami_Hamdouche_4AM_BEM', abs: path.join(V12_ROOT, 'Rami_Hamdouche_4AM_BEM'), count: 255, sha256: '5a233b3d3bfaa7d854f91c48986d3ef97eb967780d2bb112bb1624688936fd8f' },
  { label: 'bayan-platform/js/4am', abs: path.join(PLATFORM_ROOT, 'js', '4am'), count: 10, sha256: 'de93dcbe0e3fdb1bc0d493dba509e2d306da68db66ca9d5620094e549215cb3d' },
  { label: 'Rami_Hamdouche_v12_Audit_and_v12_1_Candidate', abs: path.join(V12_ROOT, 'Rami_Hamdouche_v12_Audit_and_v12_1_Candidate'), count: 307, sha256: 'be72ffabeec95509b65c7b25596139e61f4ac89c6ee205d8192aa44abc2eb8e4' },
];

const ORIGIN_MAIN_BASELINE_SHA = '8861813d4ae1e7ec0fd07d7af5e4c6ad7f3918a3';

const REQUIRED_META = ['id', 'title', 'level', 'type', 'term', 'duration', 'chapters', 'lang'];
const VALID_BASE_DESIGNS = new Set(['classique', 'couleur', 'cadre', 'colonnes', 'moderne', 'bac']);
const SE_CANONICAL_CHAPTERS = new Set([
  'النهايات والاستمرارية',
  'الاشتقاقية ودراسة الدوال',
  'الدالة الأسية',
  'الدالة اللوغاريتمية',
  'المتتاليات العددية',
  'الدوال الأصلية والحساب التكاملي',
  'المعادلات التفاضلية',
  'الأعداد المركبة والتحويلات النقطية',
  'الهندسة في الفضاء',
  'الاحتمالات',
]);
const FORBIDDEN_NON_SE_CHAPTERS = new Set([
  'الحساب: القسمة في ℤ والموافقات',
  'الإحصاء والتعديل',
]);

const HEADER_CMDS_RE = /^\\(etablissement|enseignant|anneescolaire|niveau|duree|titre|axe|theme|session|sujetunique)\b.*$/gm;
const ZONE2_DIRECTIVE_RE = /\\makeatletter|\\AddToHook|shipout\/background|\\tcbset|\\bx@(?:entete|modtitle|exotitle)|\\RenewDocumentEnvironment|\\(?:def|renewcommand)\s*\\sujetbac|\\fancy(?:head|foot)|\\newgeometry|\\begin\{(?:tikzpicture|tcolorbox)\}/;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function buildTargetSpecs() {
  const specs = [];
  for (let i = 1; i <= 20; i++) {
    specs.push({ id: `3as-t1-se-${pad2(i)}`, term: 1, allowedTypes: ['فرض', 'اختبار'], isBac: false });
  }
  for (let i = 1; i <= 20; i++) {
    specs.push({ id: `3as-t2-se-${pad2(i)}`, term: 2, allowedTypes: ['فرض', 'اختبار'], isBac: false });
  }
  for (let i = 1; i <= 20; i++) {
    specs.push({ id: `3as-t3-se-${pad2(i)}`, term: 3, allowedTypes: ['فرض', 'اختبار'], isBac: false });
  }
  for (let i = 1; i <= 20; i++) {
    specs.push({ id: `3as-bac-tajribi-se-${pad2(i)}`, term: 3, allowedTypes: ['امتحان تجريبي'], isBac: true });
  }
  return specs;
}

const TARGET_SPECS = buildTargetSpecs();
const TARGET_ID_SET = new Set(TARGET_SPECS.map(s => s.id));
const ALL_40_PAIRS = Array.from({ length: 40 }, (_, i) => `pair-${pad2(i + 1)}`);

function getBatchConfig(batch) {
  switch (batch) {
    case 't1':
      return {
        batch: 't1',
        specs: TARGET_SPECS.filter(s => s.term === 1),
        expectedPairs: Array.from({ length: 10 }, (_, i) => `pair-${pad2(i + 1)}`),
        minThemes: 10,
        minWrappers: 10,
        expectedCount: 20,
        composerIds: ['3as-t1-se-01#1', '3as-t1-se-09#1', '3as-t1-se-15#4', '3as-t1-se-20#4'],
      };
    case 't2':
      return {
        batch: 't2',
        specs: TARGET_SPECS.filter(s => s.term === 2),
        expectedPairs: Array.from({ length: 10 }, (_, i) => `pair-${pad2(i + 11)}`),
        minThemes: 10,
        minWrappers: 10,
        expectedCount: 20,
        composerIds: ['3as-t2-se-01#1', '3as-t2-se-09#1', '3as-t2-se-15#4', '3as-t2-se-20#4'],
      };
    case 't3':
      return {
        batch: 't3',
        specs: TARGET_SPECS.filter(s => s.term === 3 && !s.isBac),
        expectedPairs: Array.from({ length: 10 }, (_, i) => `pair-${pad2(i + 21)}`),
        minThemes: 10,
        minWrappers: 10,
        expectedCount: 20,
        composerIds: ['3as-t3-se-01#1', '3as-t3-se-09#1', '3as-t3-se-15#4', '3as-t3-se-20#4'],
      };
    case 'bac':
      return {
        batch: 'bac',
        specs: TARGET_SPECS.filter(s => s.isBac),
        expectedPairs: Array.from({ length: 10 }, (_, i) => `pair-${pad2(i + 31)}`),
        minThemes: 10,
        minWrappers: 10,
        expectedCount: 20,
        composerIds: ['3as-bac-tajribi-se-01#1', '3as-bac-tajribi-se-09#1', '3as-bac-tajribi-se-15#4', '3as-bac-tajribi-se-20#8'],
      };
    case 'all':
    default:
      return {
        batch: 'all',
        specs: TARGET_SPECS,
        expectedPairs: ALL_40_PAIRS,
        minThemes: 20,
        minWrappers: 20,
        expectedCount: 80,
        composerIds: ['3as-t1-se-01#1', '3as-t2-se-01#1', '3as-t3-se-01#1', '3as-bac-tajribi-se-01#1', '3as-bac-tajribi-se-20#8'],
      };
  }
}

// ---------------------------------------------------------------------
// CLI Argument Parsing (exits 2 on invalid flags/--tier/--batch)
// ---------------------------------------------------------------------
function parseCli(argv) {
  let tier = 'all';
  let batch = 'all';
  let selfTest = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--self-test') {
      selfTest = true;
    } else if (a === '--tier') {
      if (i + 1 >= argv.length) {
        console.error('ERROR: Missing value for --tier (expected 1|2|3|4|all).');
        process.exit(2);
      }
      tier = argv[++i];
    } else if (a.startsWith('--tier=')) {
      tier = a.slice('--tier='.length);
    } else if (a === '--batch') {
      if (i + 1 >= argv.length) {
        console.error('ERROR: Missing value for --batch (expected t1|t2|t3|bac|all).');
        process.exit(2);
      }
      batch = argv[++i];
    } else if (a.startsWith('--batch=')) {
      batch = a.slice('--batch='.length);
    } else if (a === '--help' || a === '-h') {
      console.log('Usage: node tests/e2e_3as_enrichment.test.js [--tier 1|2|3|4|all] [--batch t1|t2|t3|bac|all] [--self-test]');
      process.exit(0);
    } else {
      console.error(`ERROR: Unknown CLI argument "${a}".`);
      process.exit(2);
    }
  }
  if (!['1', '2', '3', '4', 'all'].includes(tier)) {
    console.error(`ERROR: Invalid --tier value "${tier}". Expected one of: 1, 2, 3, 4, all.`);
    process.exit(2);
  }
  if (!['t1', 't2', 't3', 'bac', 'all'].includes(batch)) {
    console.error(`ERROR: Invalid --batch value "${batch}". Expected one of: t1, t2, t3, bac, all.`);
    process.exit(2);
  }
  return { tier, batch, selfTest };
}

// ---------------------------------------------------------------------
// Test Collector
// ---------------------------------------------------------------------
function createCollector() {
  return {
    tier1: { name: 'Tier 1: Topic & File Completeness, Quality, Points & PDF Limits', total: 0, passed: 0, failed: 0, errors: [] },
    tier2: { name: 'Tier 2: Class Preservation, 40 Paired Visual Designs, Preamble Hygiene & murakkab', total: 0, passed: 0, failed: 0, errors: [] },
    tier3: { name: 'Tier 3: Hybrid Deduplication, SE Taxonomy & Platform Assets', total: 0, passed: 0, failed: 0, errors: [] },
    tier4: { name: 'Tier 4: E2E Integration, Composer, Idempotency & Guardrails', total: 0, passed: 0, failed: 0, errors: [] },
  };
}

function recordTest(results, tierKey, name, ok, detail = '', quietPass = false) {
  const bucket = results[tierKey];
  bucket.total++;
  if (ok) {
    bucket.passed++;
    if (!quietPass) console.log(`    ✔ PASS: ${name}`);
  } else {
    bucket.failed++;
    const msg = `✘ FAIL: ${name}${detail ? ` → ${detail}` : ''}`;
    bucket.errors.push(msg);
    console.log(`    ${msg}`);
  }
}

// ---------------------------------------------------------------------
// Shared Low-Level Utilities
// ---------------------------------------------------------------------
function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

function computeTreeHash(rootDir) {
  const entries = [];
  function walk(dir) {
    const dirents = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const d of dirents) {
      const fp = path.join(dir, d.name);
      if (d.isDirectory()) {
        walk(fp);
      } else if (d.isFile()) {
        const rel = path.relative(rootDir, fp).replace(/\\/g, '/');
        entries.push(`${rel}:${sha256File(fp)}`);
      }
    }
  }
  walk(rootDir);
  return {
    count: entries.length,
    sha256: sha256Buffer(Buffer.from(entries.join('\n'), 'utf8')),
  };
}

function stripTexComments(tex) {
  return String(tex || '').replace(/(?<!\\)%.*/g, '');
}

function getPdfPageCount(pdfPath) {
  try {
    const out = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const m = out.match(/Pages:\s+(\d+)/);
    return m ? parseInt(m[1], 10) : -1;
  } catch {
    return -1;
  }
}

function getJpegDimensions(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xFF || buf[1] !== 0xD8) return null;
  let offset = 2;
  while (offset < buf.length - 8) {
    if (buf[offset] !== 0xFF) break;
    const marker = buf[offset + 1];
    if (
      (marker >= 0xC0 && marker <= 0xC3) ||
      (marker >= 0xC5 && marker <= 0xC7) ||
      (marker >= 0xC9 && marker <= 0xCB) ||
      (marker >= 0xCD && marker <= 0xCF)
    ) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    const len = buf.readUInt16BE(offset + 2);
    offset += 2 + len;
  }
  return null;
}

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function calculateCrc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function inspectZipArchive(zipPath) {
  if (!fs.existsSync(zipPath)) {
    return { ok: false, error: `Missing ZIP: ${zipPath}`, files: [] };
  }
  const buf = fs.readFileSync(zipPath);
  let eocd = -1;
  const maxSearch = Math.min(buf.length, 65557);
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - maxSearch); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) return { ok: false, error: 'Invalid ZIP (missing EOCD)', files: [] };

  const cdCount = buf.readUInt16LE(eocd + 8);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  let pos = cdOffset;
  const files = [];
  for (let i = 0; i < cdCount; i++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      return { ok: false, error: `Corrupted central directory at ${i}`, files };
    }
    const method = buf.readUInt16LE(pos + 10);
    const expectedCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commLen = buf.readUInt16LE(pos + 32);
    const locOffset = buf.readUInt32LE(pos + 42);
    const name = buf.toString('utf8', pos + 46, pos + 46 + nameLen);
    pos += 46 + nameLen + extraLen + commLen;

    if (locOffset + 30 > buf.length || buf.readUInt32LE(locOffset) !== 0x04034b50) {
      return { ok: false, error: `Invalid local header for "${name}"`, files };
    }
    const locNameLen = buf.readUInt16LE(locOffset + 26);
    const locExtraLen = buf.readUInt16LE(locOffset + 28);
    const dataStart = locOffset + 30 + locNameLen + locExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);

    let uncomp;
    try {
      if (method === 8) uncomp = zlib.inflateRawSync(compData);
      else if (method === 0) uncomp = compData;
      else return { ok: false, error: `Unsupported ZIP method ${method} for "${name}"`, files };
    } catch (e) {
      return { ok: false, error: `ZIP inflate error for "${name}": ${e.message}`, files };
    }
    if (uncomp.length !== uncompSize) {
      return { ok: false, error: `Uncompressed size mismatch for "${name}"`, files };
    }
    const crc = calculateCrc32(uncomp);
    if (crc !== expectedCrc) {
      return { ok: false, error: `CRC32 mismatch for "${name}"`, files };
    }
    files.push({ name, size: uncompSize, crc: expectedCrc });
  }
  return { ok: true, files };
}

function extractExercisesFromTex(tex) {
  const clean = stripTexComments(tex);
  const re = /\\begin\{exercice\}(?:\[([^\]]*)\])?(?:\[([^\]]*)\])?([\s\S]*?)\\end\{exercice\}/g;
  const list = [];
  let m;
  let n = 0;
  while ((m = re.exec(clean)) !== null) {
    n++;
    const ptsStr = (m[1] || '').trim();
    const titleStr = (m[2] || '').trim();
    const body = m[3];
    const solMatches = [...body.matchAll(/\\begin\{solution\}([\s\S]*?)\\end\{solution\}/g)].map(x => x[1]);
    const stmtOnly = body
      .replace(/\\begin\{solution\}[\s\S]*?\\end\{solution\}/g, '')
      .replace(/\\begin\{hall\}[\s\S]*?\\end\{hall\}/g, '');
    list.push({
      n,
      index: m.index,
      ptsStr,
      titleStr,
      body,
      solMatches,
      stmtOnly,
    });
  }
  return list;
}

function parseArabicNum(s) {
  return parseFloat(String(s).replace(',', '.'));
}

// ---------------------------------------------------------------------
// Tier 1 Validators (pure & reusable for --self-test)
// ---------------------------------------------------------------------
function validateMetaSchema(meta, expectedSpec) {
  const errors = [];
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
    return ['meta.json is not a JSON object'];
  }
  for (const key of REQUIRED_META) {
    if (meta[key] === undefined || meta[key] === null || meta[key] === '') {
      errors.push(`missing REQUIRED_META key "${key}"`);
    }
  }
  if (meta.id !== expectedSpec.id) errors.push(`id "${meta.id}" !== "${expectedSpec.id}"`);
  if (meta.level !== '3AS') errors.push(`level "${meta.level}" !== "3AS"`);
  if (meta.stream !== 'علوم تجريبية') errors.push(`stream "${meta.stream}" !== "علوم تجريبية"`);
  if (!expectedSpec.allowedTypes.includes(meta.type)) {
    errors.push(`type "${meta.type}" not in [${expectedSpec.allowedTypes.join(', ')}]`);
  }
  if (meta.term !== expectedSpec.term) errors.push(`term ${meta.term} !== ${expectedSpec.term}`);
  if (typeof meta.duration !== 'string' || !meta.duration.trim()) errors.push('invalid duration');
  if (!Array.isArray(meta.chapters) || meta.chapters.length < 2 || meta.chapters.length > 4 ||
      meta.chapters.some(c => typeof c !== 'string' || !c.trim())) {
    errors.push('chapters must be an array of 2..4 non-empty strings');
  }
  if (meta.lang !== 'ar') errors.push(`lang "${meta.lang}" !== "ar"`);
  if (typeof meta.design !== 'string' || !VALID_BASE_DESIGNS.has(meta.design)) {
    errors.push(`design "${meta.design}" not in valid base presets`);
  }
  if (typeof meta.design_pair !== 'string' || !/^pair-(0[1-9]|[1-3][0-9]|40)$/.test(meta.design_pair)) {
    errors.push(`invalid design_pair "${meta.design_pair}"`);
  }
  if (![1, 2, 3].includes(meta.difficulty)) {
    errors.push(`difficulty "${meta.difficulty}" not in [1,2,3]`);
  }
  if (typeof meta.summary !== 'string' || !meta.summary.trim()) {
    errors.push('missing or empty summary');
  }
  return errors;
}

function validateCorrigeTex(corrigeTex) {
  const clean = stripTexComments(corrigeTex);
  const hasPass = /\\PassOptionsToClass\{solution\}\{bayan-exam\}/.test(clean);
  const hasInput = /\\input\{sujet(?:\.tex)?\}/.test(clean);
  if (!hasPass || !hasInput) {
    return `corrige.tex missing required directives (PassOptionsToClass=${hasPass}, input=${hasInput})`;
  }
  return null;
}

function computeContentStats(tex) {
  const docIdx = tex.indexOf('\\begin{document}');
  if (docIdx < 0) return { exos: 0, items: 0, error: 'missing \\begin{document}' };
  let body = stripTexComments(tex.slice(docIdx));
  body = body
    .replace(/\\begin\{solution\}[\s\S]*?\\end\{solution\}/g, '')
    .replace(/\\begin\{hall\}[\s\S]*?\\end\{hall\}/g, '');
  const exos = (body.match(/\\begin\{exercice\}/g) || []).length;
  const items = (body.match(/\\item\b/g) || []).length;
  return { exos, items, error: null };
}

function validatePointsAndSolutions(tex, type) {
  const errors = [];
  const exos = extractExercisesFromTex(tex);
  if (exos.length === 0) {
    return { ok: false, errors: ['no \\begin{exercice} blocks found'], total: 0, subjectTotals: [] };
  }

  let total = 0;
  for (const ex of exos) {
    if (ex.solMatches.length === 0) {
      errors.push(`exo ${ex.n}: missing \\begin{solution}...\\end{solution}`);
      continue;
    }
    const solCombined = ex.solMatches.join('\n');
    if (!solCombined.trim()) {
      errors.push(`exo ${ex.n}: empty solution block`);
    }
    const ptsMatches = [...solCombined.matchAll(/\\(?:pts|nuqta)\{([\d.,]+)\}/g)];
    if (ptsMatches.length === 0) {
      errors.push(`exo ${ex.n}: missing \\pts{...}/\\nuqta{...} inside solution`);
    }
    const solSum = ptsMatches.reduce((acc, m) => acc + parseArabicNum(m[1]), 0);
    if (!ex.ptsStr) {
      errors.push(`exo ${ex.n}: missing [pts] header argument`);
    } else {
      const declared = parseArabicNum(ex.ptsStr);
      if (Number.isNaN(declared)) {
        errors.push(`exo ${ex.n}: invalid [pts] "${ex.ptsStr}"`);
      } else {
        total += declared;
        if (Math.abs(solSum - declared) > 1e-6) {
          errors.push(`exo ${ex.n}: solution sum ${solSum} != declared ${declared}`);
        }
      }
    }
  }

  const clean = stripTexComments(tex);
  const docIdx = clean.indexOf('\\begin{document}');
  const docBody = docIdx >= 0 ? clean.slice(docIdx) : clean;
  const bacMatches = [...docBody.matchAll(/\\sujetbac\{([^}]*)\}/g)];
  const subjectTotals = [];

  if (type === 'امتحان تجريبي') {
    if (bacMatches.length !== 2) {
      errors.push(`امتحان تجريبي must contain exactly 2 \\sujetbac sections (found ${bacMatches.length})`);
    } else {
      for (let i = 0; i < bacMatches.length; i++) {
        const start = bacMatches[i].index;
        const end = i + 1 < bacMatches.length ? bacMatches[i + 1].index : docBody.length;
        const chunk = docBody.slice(start, end);
        const chunkExos = extractExercisesFromTex(chunk);
        const chunkSum = chunkExos.reduce((acc, e) => acc + (parseArabicNum(e.ptsStr) || 0), 0);
        subjectTotals.push({ label: bacMatches[i][1].trim(), count: chunkExos.length, sum: chunkSum });
        if (chunkExos.length !== 4) {
          errors.push(`\\sujetbac{${bacMatches[i][1]}} has ${chunkExos.length} exercises (expected 4)`);
        }
        if (Math.abs(chunkSum - 20) > 1e-6) {
          errors.push(`\\sujetbac{${bacMatches[i][1]}} sums to ${chunkSum} pts (expected 20.0)`);
        }
      }
    }
    if (Math.abs(total - 40) > 1e-6) {
      errors.push(`Mock Bac total ${total} !== 40.0`);
    }
  } else {
    if (Math.abs(total - 20) > 1e-6) {
      errors.push(`Topic total ${total} !== 20.0`);
    }
  }

  return { ok: errors.length === 0, errors, total, subjectTotals };
}

function validateQuality3AS(tex, type) {
  const stats = computeContentStats(tex);
  if (stats.error) return { ok: false, stats, error: stats.error };
  if (type === 'فرض') {
    if (stats.exos < 2 || stats.items < 8) {
      return { ok: false, stats, error: `فرض requires exos>=2 & items>=8 (got exos=${stats.exos}, items=${stats.items})` };
    }
  } else if (type === 'اختبار') {
    if (stats.exos < 4 || stats.items < 18) {
      return { ok: false, stats, error: `اختبار requires exos>=4 & items>=18 (got exos=${stats.exos}, items=${stats.items})` };
    }
  } else if (type === 'امتحان تجريبي') {
    if (stats.exos !== 8 || stats.items < 30) {
      return { ok: false, stats, error: `امتحان تجريبي requires exos==8 & items>=30 (got exos=${stats.exos}, items=${stats.items})` };
    }
  }
  return { ok: true, stats, error: null };
}

function validatePdfLimits(sujetPdfPath, corrigePdfPath, type) {
  if (!fs.existsSync(sujetPdfPath)) return { ok: false, error: `Missing ${sujetPdfPath}` };
  if (!fs.existsSync(corrigePdfPath)) return { ok: false, error: `Missing ${corrigePdfPath}` };
  const sPages = getPdfPageCount(sujetPdfPath);
  const cPages = getPdfPageCount(corrigePdfPath);
  if (sPages < 1 || cPages < 1) {
    return { ok: false, error: `pdfinfo failed (sujet=${sPages}, corrige=${cPages})` };
  }
  if (type === 'امتحان تجريبي') {
    if (sPages < 2 || sPages > 6 || cPages < sPages || cPages > 12) {
      return { ok: false, error: `Mock Bac page limits violated: sujet=${sPages} (2..6), corrige=${cPages} (sujet..12)` };
    }
  } else {
    if (sPages < 1 || sPages > 2 || cPages < sPages || cPages > 10) {
      return { ok: false, error: `Exam page limits violated: sujet=${sPages} (1..2), corrige=${cPages} (sujet..10)` };
    }
  }
  return { ok: true, sPages, cPages };
}

function validateTemplateDirTier1(tdir, expectedSpec, pdfDir) {
  const errors = [];
  const sujetPath = path.join(tdir, 'sujet.tex');
  const corrPath = path.join(tdir, 'corrige.tex');
  const metaPath = path.join(tdir, 'meta.json');

  if (!fs.existsSync(sujetPath) || fs.statSync(sujetPath).size === 0) {
    errors.push('missing or empty sujet.tex');
  }
  if (!fs.existsSync(corrPath)) {
    errors.push('missing corrige.tex');
  } else {
    const cerr = validateCorrigeTex(fs.readFileSync(corrPath, 'utf8'));
    if (cerr) errors.push(cerr);
  }

  let meta = null;
  if (!fs.existsSync(metaPath)) {
    errors.push('missing meta.json');
  } else {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      errors.push(...validateMetaSchema(meta, expectedSpec));
    } catch (e) {
      errors.push(`invalid meta.json: ${e.message}`);
    }
  }

  if (fs.existsSync(sujetPath)) {
    const tex = fs.readFileSync(sujetPath, 'utf8');
    const docType = meta && meta.type ? meta.type : expectedSpec.allowedTypes[0];
    const q = validateQuality3AS(tex, docType);
    if (!q.ok) errors.push(q.error);
    const pts = validatePointsAndSolutions(tex, docType);
    if (!pts.ok) errors.push(...pts.errors);
  }

  if (pdfDir) {
    const docType = meta && meta.type ? meta.type : expectedSpec.allowedTypes[0];
    const p = validatePdfLimits(path.join(pdfDir, 'sujet.pdf'), path.join(pdfDir, 'corrige.pdf'), docType);
    if (!p.ok) errors.push(p.error);
  }

  return { ok: errors.length === 0, errors, meta };
}

// ---------------------------------------------------------------------
// Tier 2 Validators (Class, Zone 1/2/3, 40 Paired Designs, normexo + murakkab)
// ---------------------------------------------------------------------
function validateZone1Preamble(tex) {
  const docIdx = tex.indexOf('\\begin{document}');
  if (docIdx < 0) return { ok: false, leakage: 'missing \\begin{document}' };
  const head = tex.slice(0, docIdx);
  const clsMatch = head.match(/^\\documentclass(?:\[([^\]]*)\])?\{([^}]*)\}.*$/m);
  if (!clsMatch) return { ok: false, leakage: 'missing \\documentclass line' };
  if (clsMatch[2].trim() !== 'bayan-exam') {
    return { ok: false, leakage: `unexpected class "${clsMatch[2]}"` };
  }
  if ((clsMatch[1] || '').includes('murakkab')) {
    return { ok: false, leakage: 'template sujet.tex must not hardcode murakkab class option' };
  }
  const afterCls = head.slice(clsMatch.index + clsMatch[0].length);
  const leakage = afterCls
    .replace(HEADER_CMDS_RE, '')
    .split(/\r?\n/)
    .filter(l => l.trim() && !l.trimStart().startsWith('%'))
    .join('\n')
    .trim();
  return { ok: leakage === '', leakage };
}

function extractThemePalette(tex) {
  const docCut = tex.search(/\\begin\{exercice\}|\\sujetbac\{/);
  const scope = stripTexComments(docCut >= 0 ? tex.slice(0, docCut) : tex);
  const m = scope.match(/\\theme(?:\[([^\]]*)\])?\{([^}]*)\}/);
  if (!m) return null;
  const accent = (m[1] || '').trim().toUpperCase();
  const main = (m[2] || '').trim().toUpperCase();
  return main ? `${accent}|${main}` : null;
}

function analyzeZone2VisualWrapper(tex) {
  const docStart = tex.indexOf('\\begin{document}');
  if (docStart < 0) return { ok: false, error: 'missing \\begin{document}', signature: '' };
  const afterDoc = tex.slice(docStart + '\\begin{document}'.length);
  const firstExIdx = afterDoc.search(/\\begin\{exercice\}|\\sujetbac\{/);
  const zone2Raw = firstExIdx >= 0 ? afterDoc.slice(0, firstExIdx) : afterDoc;
  const zone2Clean = stripTexComments(zone2Raw).trim();
  const hasDirective = ZONE2_DIRECTIVE_RE.test(zone2Clean);
  if (!zone2Clean || !hasDirective) {
    return { ok: false, error: 'Zone 2 lacks template-level visual wrapper customization', signature: '' };
  }
  // Structural signature: strip hex codes, theme invocation, Arabic text, and whitespace
  const structural = zone2Clean
    .replace(/\\theme(?:\[[^\]]*\])?\{[^}]*\}/g, '')
    .replace(/#?[0-9A-Fa-f]{6}\b/g, 'HEX')
    .replace(/[\u0600-\u06FF]+/g, 'AR')
    .replace(/\s+/g, ' ')
    .trim();
  return { ok: true, signature: structural };
}

function checkBalancedEnvs(tex) {
  const envs = ['questions', 'harfs', 'enumerate', 'itemize', 'solution', 'tikzpicture', 'bxfit', 'figltr', 'LTR', 'center', 'axis'];
  const clean = stripTexComments(tex);
  for (const env of envs) {
    const b = (clean.match(new RegExp(`\\\\begin\\{${env}\\}`, 'g')) || []).length;
    const e = (clean.match(new RegExp(`\\\\end\\{${env}\\}`, 'g')) || []).length;
    if (b !== e) return `unbalanced \\begin{${env}} (${b}) vs \\end{${env}} (${e})`;
  }
  return null;
}

function validateZone3AndNormexo(tex) {
  const exos = extractExercisesFromTex(tex);
  const errors = [];
  const normalized = [];
  if (exos.length === 0) {
    return { ok: false, errors: ['no exercises extracted'], normalized };
  }
  for (const ex of exos) {
    const cleanBody = ex.body; // already comment-stripped
    if (/\\includegraphics(?![a-zA-Z@])/.test(cleanBody)) {
      errors.push(`exo ${ex.n}: forbidden \\includegraphics`);
    }
    if (/\\input(?![a-zA-Z@])/.test(cleanBody)) {
      errors.push(`exo ${ex.n}: forbidden \\input`);
    }
    if (/\\write18(?![a-zA-Z@])/.test(cleanBody)) {
      errors.push(`exo ${ex.n}: forbidden \\write18`);
    }
    if (/المصدر\s*:/.test(cleanBody)) {
      errors.push(`exo ${ex.n}: forbidden metadata "المصدر:"`);
    }
    if (/\\(epsfig|psfig|includegraphics)\b/.test(cleanBody)) {
      errors.push(`exo ${ex.n}: non-TikZ external figure macro`);
    }
    const normRes = normexo.normalize(cleanBody.trim());
    if (!normRes || typeof normRes.tex !== 'string' || !normRes.tex.trim()) {
      errors.push(`exo ${ex.n}: normexo.normalize returned empty output`);
      continue;
    }
    const balErr = checkBalancedEnvs(normRes.tex);
    if (balErr) {
      errors.push(`exo ${ex.n}: post-normexo ${balErr}`);
    }
    normalized.push({
      n: ex.n,
      pts: ex.ptsStr || '4',
      title: normexo.shortTitle(ex.titleStr || `التمرين ${ex.n}`),
      tex: normRes.tex.trim(),
    });
  }
  return { ok: errors.length === 0, errors, normalized };
}

function validatePairsDistribution(parsedTemplates, { expectedPairs = ALL_40_PAIRS, minThemes = 20, minWrappers = 20 } = {}) {
  const errors = [];
  const pairGroups = new Map();
  const themes = new Set();
  const wrappers = new Set();

  for (const item of parsedTemplates) {
    const pair = item.meta && item.meta.design_pair;
    if (pair) {
      if (!pairGroups.has(pair)) pairGroups.set(pair, []);
      pairGroups.get(pair).push(item.id);
    }
    if (item.theme) themes.add(item.theme);
    if (item.zone2 && item.zone2.signature) {
      wrappers.add(`${item.meta ? item.meta.design : ''}|${item.zone2.signature}`);
    }
  }

  const expectedSet = new Set(expectedPairs);
  const missingPairs = expectedPairs.filter(p => !pairGroups.has(p));
  if (missingPairs.length > 0) {
    errors.push(`missing design_pair(s): ${missingPairs.slice(0, 10).join(', ')}${missingPairs.length > 10 ? '...' : ''}`);
  }
  const unexpectedPairs = [...pairGroups.keys()].filter(p => !expectedSet.has(p));
  if (unexpectedPairs.length > 0) {
    errors.push(`unexpected design_pair(s) for batch: ${unexpectedPairs.slice(0, 10).join(', ')}`);
  }
  const wrongCardinality = [];
  for (const [pair, ids] of pairGroups.entries()) {
    if (ids.length !== 2) wrongCardinality.push(`${pair}(${ids.length})`);
  }
  if (wrongCardinality.length > 0) {
    errors.push(`design_pair cardinality != 2: ${wrongCardinality.slice(0, 10).join(', ')}`);
  }
  if (themes.size < minThemes) {
    errors.push(`insufficient \\theme palette diversity: ${themes.size} (< ${minThemes})`);
  }
  if (wrappers.size < minWrappers) {
    errors.push(`insufficient Zone 2 structural wrapper diversity: ${wrappers.size} (< ${minWrappers})`);
  }

  return {
    ok: errors.length === 0,
    errors,
    pairCount: pairGroups.size,
    themeCount: themes.size,
    wrapperCount: wrappers.size,
  };
}

function spawnAsync(cmd, args, opts) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, opts);
    let stdout = '';
    let stderr = '';
    if (child.stdout) child.stdout.on('data', d => { stdout += d; });
    if (child.stderr) child.stderr.on('data', d => { stderr += d; });
    child.on('close', code => resolve({ status: code, stdout, stderr }));
    child.on('error', err => resolve({ status: -1, stdout, stderr: err.message }));
  });
}

async function compileSingleMurakkabDoc(docSpec, env) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bayan-murakkab-'));
  try {
    fs.copyFileSync(CLS_SOURCE_PATH, path.join(tmpDir, 'bayan-exam.cls'));
    const clsOpt = docSpec.isBac ? 'bac,murakkab' : 'couleur,murakkab';
    const hdr = [
      `\\documentclass[${clsOpt}]{bayan-exam}`,
      docSpec.isBac ? '' : '\\theme{0E7C86}',
      '\\etablissement{ثانوية}',
      '\\enseignant{أ.}',
      '\\anneescolaire{2026/2025}',
      docSpec.isBac ? '\\session{ماي 2026}' : '',
      '\\niveau{3 علوم تجريبية}',
      docSpec.isBac ? '\\duree{03 سا و30 د}' : '\\duree{ساعتان}',
      '\\titre{اختبار التجميع Murakkab}',
      '\\begin{document}',
      '\\entete',
    ].filter(Boolean).join('\n');

    const bodyParts = docSpec.exercises.map(ex => {
      const ttl = ex.title ? `[${ex.title.replace(/[\[\]%]/g, '')}]` : '';
      return `\\begin{exercice}[${ex.pts}]${ttl}\n${ex.tex}\n\\end{exercice}`;
    }).join('\n\n');

    const sujetTex = `${hdr}\n${bodyParts}\n\\finsujet\n\\end{document}\n`;
    const corrigeTex = '\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n';
    fs.writeFileSync(path.join(tmpDir, 'sujet.tex'), sujetTex, 'utf8');
    fs.writeFileSync(path.join(tmpDir, 'corrige.tex'), corrigeTex, 'utf8');

    const args = ['-interaction=nonstopmode', '-halt-on-error', '-no-shell-escape'];
    const r1 = await spawnAsync('xelatex', [...args, 'sujet.tex'], { cwd: tmpDir, env });
    if (r1.status !== 0) {
      const log = fs.existsSync(path.join(tmpDir, 'sujet.log'))
        ? fs.readFileSync(path.join(tmpDir, 'sujet.log'), 'utf8')
        : r1.stderr;
      const errIdx = log.indexOf('\n!');
      return { ok: false, label: docSpec.label, error: `sujet xelatex failed: ${errIdx >= 0 ? log.slice(errIdx, errIdx + 280) : r1.stdout.slice(-280)}` };
    }
    const r2 = await spawnAsync('xelatex', [...args, 'corrige.tex'], { cwd: tmpDir, env });
    if (r2.status !== 0) {
      const log = fs.existsSync(path.join(tmpDir, 'corrige.log'))
        ? fs.readFileSync(path.join(tmpDir, 'corrige.log'), 'utf8')
        : r2.stderr;
      const errIdx = log.indexOf('\n!');
      return { ok: false, label: docSpec.label, error: `corrige xelatex failed: ${errIdx >= 0 ? log.slice(errIdx, errIdx + 280) : r2.stdout.slice(-280)}` };
    }
    for (const f of ['sujet.log', 'corrige.log']) {
      const log = fs.readFileSync(path.join(tmpDir, f), 'utf8');
      const mc = log.match(/Missing character: There is no .+ in font[^\r\n]*/);
      if (mc) {
        return { ok: false, label: docSpec.label, error: `${f}: ${mc[0]}` };
      }
    }
    return { ok: true, label: docSpec.label };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function compileMurakkabInBatches(templateItems, batchSize = 5) {
  const env = {
    ...process.env,
    TEXINPUTS: `.${path.delimiter}${LATEX_DIR}//${path.delimiter}`,
  };
  const normalItems = templateItems.filter(it => !it.isBac);
  const bacItems = templateItems.filter(it => it.isBac);

  const batches = [];
  for (let i = 0; i < normalItems.length; i += batchSize) {
    const slice = normalItems.slice(i, i + batchSize);
    batches.push({
      label: `murakkab-normal[${slice.map(s => s.id).join(',')}]`,
      isBac: false,
      items: slice,
      exercises: slice.flatMap(s => s.normalized),
    });
  }
  for (let i = 0; i < bacItems.length; i += batchSize) {
    const slice = bacItems.slice(i, i + batchSize);
    batches.push({
      label: `murakkab-bac[${slice.map(s => s.id).join(',')}]`,
      isBac: true,
      items: slice,
      exercises: slice.flatMap(s => s.normalized),
    });
  }

  const concurrency = Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2)));
  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < batches.length) {
      const batch = batches[cursor++];
      const res = await compileSingleMurakkabDoc(batch, env);
      if (!res.ok && batch.items.length > 1) {
        // Bisect to identify the exact failing template(s)
        for (const single of batch.items) {
          const singleRes = await compileSingleMurakkabDoc({
            label: single.id,
            isBac: single.isBac,
            exercises: single.normalized,
          }, env);
          if (!singleRes.ok) results.push(singleRes);
        }
      } else {
        results.push(res);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, batches.length || 1) }, worker));
  return results;
}

// ---------------------------------------------------------------------
// Tier 3 Validators (Hybrid Dedup Rules D1-D4, SE Taxonomy, Assets)
// ---------------------------------------------------------------------
function normTextForDedup(s) {
  let t = stripTexComments(s);
  t = t.replace(/\{\\small\\color\{\w+\}\\textbf\{[^{}]{1,20}:\}[^\n]*\}/g, ' ');
  t = t.replace(/المصدر:[^\n]*/g, ' ');
  t = t.replace(/\\begin\{(questions|harfs|enumerate|itemize|figltr|LTR|center|bxfit|encadre|shakl|cotecote)\}(?:\[[^\]]*\])?/g, ' ');
  t = t.replace(/\\end\{(questions|harfs|enumerate|itemize|figltr|LTR|center|bxfit|encadre|shakl|cotecote)\}/g, ' ');
  t = t.replace(/\\(item|par|textbf|underline|displaystyle|limits|left|right|quad|qquad|smallskip|medskip|bigskip|noindent|centering)\b/g, ' ');
  t = t.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
  t = t.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  t = t.replace(/\\e(?![a-zA-Z])/g, 'e').replace(/\\im(?![a-zA-Z])/g, 'i');
  t = t.replace(/\\(dfrac|tfrac)\b/g, '\\frac');
  t = t.replace(/\\leqslant/g, '\\le').replace(/\\geqslant/g, '\\ge');
  t = t.replace(/[،؛:.«»()\[\]{}]/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

function canonicalizeMath(expr) {
  return String(expr || '')
    .replace(/\\(displaystyle|limits|left|right|quad|qquad)\b/g, '')
    .replace(/\\,|\\;|\\:|\\!/g, '')
    .replace(/\\mathrm\{e\}|\\e(?![a-zA-Z])/g, 'e')
    .replace(/\\mathrm\{i\}|\\im(?![a-zA-Z])/g, 'i')
    .replace(/\\(dfrac|tfrac)/g, '\\frac')
    .replace(/\\leqslant/g, '\\le').replace(/\\geqslant/g, '\\ge')
    .replace(/\\ln\s+/g, '\\ln')
    .replace(/([\^_])\{([a-zA-Z0-9])\}/g, '$1$2')
    .replace(/\s+/g, '')
    .replace(/[.,;:]+$/, '');
}

function extractDefiningExprs(stmt) {
  const clean = stripTexComments(stmt).replace(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g, '');
  const maths = [];
  const mathRe = /\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$([^$]+)\$/g;
  let m;
  while ((m = mathRe.exec(clean)) !== null) {
    maths.push(m[1] ?? m[2] ?? m[3] ?? m[4]);
  }
  const defs = new Set();
  const lhsRe = /^(?:(?:f|g|h|k|p|q|F|G|H|P|Q|R)(?:'|'')?\([xzt]\)|u_\{?n\+1\}?|v_n|w_n|z_[A-Z1-3]|y''?|I_n)$/;
  const genericBlacklist = new Set(['g(x)=0', 'f(x)=0', 'f(x)=m', "f'(x)=g(x)", 'h(x)=0']);
  for (const chunk of maths) {
    // Strip thin-space commands BEFORE splitting on commas/semicolons
    const preStripped = chunk.replace(/\\[,;:!]/g, '');
    const parts = preStripped.split(/[,;]|\\text\{[^}]*\}/);
    for (const part of parts) {
      const eqIdx = part.indexOf('=');
      if (eqIdx < 0) continue;
      const lhs = canonicalizeMath(part.slice(0, eqIdx));
      const rhs = canonicalizeMath(part.slice(eqIdx + 1));
      if (!lhsRe.test(lhs) || !rhs || rhs.length < 3) continue;
      const full = `${lhs}=${rhs}`;
      if (full.length >= 8 && !genericBlacklist.has(full)) {
        defs.add(full);
      }
      if (rhs.length >= 8 && !genericBlacklist.has(full)) {
        defs.add(`RHS:${rhs}`);
      }
    }
  }
  return defs;
}

function extractNumericSignature(stmt) {
  const clean = stripTexComments(stmt).replace(/المصدر:[^\n]*/g, ' ');
  const matches = clean.match(/\b\d+(?:[.,{}/]\d+)?\b/g) || [];
  return matches.map(x => x.replace(/\{,\}/g, '.').replace(',', '.'));
}

function buildWordNgrams(str, k) {
  const tokens = str ? str.split(' ') : [];
  const s = new Set();
  for (let i = 0; i <= tokens.length - k; i++) {
    s.add(tokens.slice(i, i + k).join(' '));
  }
  return s;
}

function buildCharNgrams(str, k) {
  const c = str.replace(/\s+/g, '');
  const s = new Set();
  for (let i = 0; i <= c.length - k; i++) {
    s.add(c.slice(i, i + k));
  }
  return s;
}

function jaccardAndContain(a, b) {
  if (!a.size || !b.size) return { jacc: 0, contain: 0, minSize: 0 };
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const minSize = Math.min(a.size, b.size);
  return {
    jacc: inter / (a.size + b.size - inter),
    contain: inter / minSize,
    minSize,
  };
}

function multisetJaccard(a, b) {
  if (!a.length || !b.length) return { score: 0, inter: 0 };
  const ma = new Map();
  const mb = new Map();
  for (const x of a) ma.set(x, (ma.get(x) || 0) + 1);
  for (const x of b) mb.set(x, (mb.get(x) || 0) + 1);
  let inter = 0;
  let uni = 0;
  const keys = new Set([...ma.keys(), ...mb.keys()]);
  for (const k of keys) {
    const ca = ma.get(k) || 0;
    const cb = mb.get(k) || 0;
    inter += Math.min(ca, cb);
    uni += Math.max(ca, cb);
  }
  return { score: uni ? inter / uni : 0, inter };
}

function indexExerciseForDedup(docId, n, stmtOnly) {
  const nt = normTextForDedup(stmtOnly);
  return {
    exId: `${docId}#${n}`,
    docId,
    nt,
    hash: nt.length >= 60 ? sha256Buffer(Buffer.from(nt, 'utf8')) : null,
    w3: buildWordNgrams(nt, 3),
    c6: buildCharNgrams(nt, 6),
    defs: extractDefiningExprs(stmtOnly),
    nums: extractNumericSignature(stmtOnly),
  };
}

function compareExercisesDedup(a, b) {
  const d1 = Boolean(a.hash && b.hash && a.hash === b.hash);
  const wStats = jaccardAndContain(a.w3, b.w3);
  const cStats = jaccardAndContain(a.c6, b.c6);
  const w3 = wStats.jacc;
  const c6 = cStats.jacc;
  const d2 = w3 >= 0.44 || c6 >= 0.56;
  const sharedDefs = [...a.defs].filter(d => b.defs.has(d));
  const d3 = sharedDefs.some(d => d.length >= 12) || sharedDefs.filter(d => d.length >= 8).length >= 2;
  const ms = multisetJaccard(a.nums, b.nums);
  const d4 = (w3 >= 0.30 || (wStats.minSize >= 25 && wStats.contain >= 0.45)) && ms.score >= 0.65 && ms.inter >= 4;
  if (!d1 && !d2 && !d3 && !d4) return null;
  const rules = [];
  if (d1) rules.push('D1(exact-hash)');
  if (d2) rules.push(`D2(w3=${w3.toFixed(2)},c6=${c6.toFixed(2)})`);
  if (d3) rules.push(`D3(defs=${sharedDefs.slice(0, 2).join(',')})`);
  if (d4) rules.push(`D4(w3=${w3.toFixed(2)},wc=${wStats.contain.toFixed(2)},nums=${ms.score.toFixed(2)}/${ms.inter})`);
  return { a: a.exId, b: b.exId, rules };
}

function loadBaseline3asExercises(excludeIds = TARGET_ID_SET, templatesDir = TEMPLATES_DIR, includeEnrichPy = (templatesDir === TEMPLATES_DIR)) {
  const dirs = fs.readdirSync(templatesDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && d.name.startsWith('3as') && !excludeIds.has(d.name))
    .map(d => d.name)
    .sort();
  const indexed = [];
  for (const id of dirs) {
    const bp = path.join(templatesDir, id, 'bank.tex');
    const sp = path.join(templatesDir, id, 'sujet.tex');
    const srcPath = fs.existsSync(bp) ? bp : sp;
    if (!fs.existsSync(srcPath)) continue;
    const tex = fs.readFileSync(srcPath, 'utf8');
    for (const ex of extractExercisesFromTex(tex)) {
      indexed.push(indexExerciseForDedup(id, ex.n, ex.stmtOnly));
    }
  }
  if (includeEnrichPy && fs.existsSync(path.join(PLATFORM_ROOT, 'tools', 'enrichment', 'enrich_3as.py'))) {
    const pyScript = [
      'import json, sys',
      'sys.path.insert(0, ".")',
      'from tools.enrichment.enrich_3as import EXERCISES_3AS',
      'out = [{"doc": ex.get("doc", "?"), "n": ex.get("n", "?"), "tex": ex.get("tex", "")} for ex in EXERCISES_3AS]',
      'sys.stdout.write(json.dumps(out, ensure_ascii=False))',
    ].join('\n');
    const r = spawnSync('python', ['-c', pyScript], {
      cwd: PLATFORM_ROOT,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      encoding: 'utf8',
    });
    if (r.status === 0 && r.stdout) {
      const extra = JSON.parse(r.stdout);
      for (const ex of extra) {
        if (excludeIds && excludeIds.has(ex.doc)) continue;
        const cleanBody = stripTexComments(ex.tex || '');
        const stmtOnly = cleanBody
          .replace(/\\begin\{solution\}[\s\S]*?\\end\{solution\}/g, '')
          .replace(/\\begin\{hall\}[\s\S]*?\\end\{hall\}/g, '');
        indexed.push(indexExerciseForDedup(`enrich_3as:${ex.doc}`, ex.n, stmtOnly));
      }
    } else {
      throw new Error(`Failed to load enrich_3as.py: ${(r.stderr || '').slice(0, 200)}`);
    }
  }
  return { templateCount: dirs.length, exercises: indexed };
}

function checkDeduplication(newIndexed, baselineIndexed) {
  const hits = [];
  // 1. New vs Baseline
  for (const a of newIndexed) {
    for (const b of baselineIndexed) {
      const hit = compareExercisesDedup(a, b);
      if (hit) hits.push({ scope: 'new-vs-baseline', ...hit });
    }
  }
  // 2. New vs New (unordered pairs)
  for (let i = 0; i < newIndexed.length; i++) {
    for (let j = i + 1; j < newIndexed.length; j++) {
      const hit = compareExercisesDedup(newIndexed[i], newIndexed[j]);
      if (hit) hits.push({ scope: 'new-vs-new', ...hit });
    }
  }
  return hits;
}

function validateSeChapters(chapters) {
  if (!Array.isArray(chapters) || chapters.length === 0) {
    return { ok: false, error: 'empty or non-array chapters' };
  }
  for (const c of chapters) {
    if (FORBIDDEN_NON_SE_CHAPTERS.has(c)) {
      return { ok: false, error: `forbidden non-SE chapter "${c}"` };
    }
    if (!SE_CANONICAL_CHAPTERS.has(c)) {
      return { ok: false, error: `non-canonical 3AS SE chapter "${c}"` };
    }
  }
  return { ok: true };
}

function validatePlatformAssetsForIds(targetIds, results, tierKey, quietPass = false) {
  let catalog = null;
  let exercisesData = null;
  let ratiosData = null;
  try {
    catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
    recordTest(results, tierKey, 'catalog.json parses as valid JSON', Array.isArray(catalog.templates));
  } catch (e) {
    recordTest(results, tierKey, 'catalog.json parses as valid JSON', false, e.message);
    return;
  }
  try {
    exercisesData = JSON.parse(fs.readFileSync(EXERCISES_PATH, 'utf8'));
    recordTest(results, tierKey, 'exercises.json parses as valid JSON',
      Boolean(exercisesData && exercisesData.docs && Array.isArray(exercisesData.exercises)));
  } catch (e) {
    recordTest(results, tierKey, 'exercises.json parses as valid JSON', false, e.message);
    return;
  }
  try {
    ratiosData = JSON.parse(fs.readFileSync(RATIOS_PATH, 'utf8'));
    recordTest(results, tierKey, 'asatida/x/_ratios.json parses as valid JSON',
      Boolean(ratiosData && typeof ratiosData === 'object'));
  } catch (e) {
    recordTest(results, tierKey, 'asatida/x/_ratios.json parses as valid JSON', false, e.message);
    return;
  }

  const catById = new Map();
  let dupCatId = null;
  for (const t of catalog.templates) {
    if (catById.has(t.id)) dupCatId = t.id;
    catById.set(t.id, t);
  }
  recordTest(results, tierKey, 'catalog.json contains unique template IDs', dupCatId === null, `dup: ${dupCatId}`);

  const exosByDoc = new Map();
  for (const ex of exercisesData.exercises) {
    const docId = ex.doc || (ex.id && ex.id.split('#')[0]);
    if (!exosByDoc.has(docId)) exosByDoc.set(docId, []);
    exosByDoc.get(docId).push(ex);
  }

  for (const tid of targetIds) {
    const entry = catById.get(tid);
    const docDir = path.join(T_DIR, tid);
    const errs = [];

    if (!entry) {
      errs.push('missing in catalog.json');
    } else {
      const sPdf = path.join(docDir, 'sujet.pdf');
      const cPdf = path.join(docDir, 'corrige.pdf');
      if (!fs.existsSync(sPdf) || fs.statSync(sPdf).size < 1000) errs.push('missing/small sujet.pdf');
      if (!fs.existsSync(cPdf) || fs.statSync(cPdf).size < 1000) errs.push('missing/small corrige.pdf');

      const sPages = entry.pages && entry.pages.sujet;
      const cPages = entry.pages && entry.pages.corrige;
      if (!sPages || !cPages) errs.push('missing pages metadata');
      for (let p = 1; p <= (sPages || 1); p++) {
        const jpg = path.join(docDir, `sujet-${p}.jpg`);
        if (!fs.existsSync(jpg) || fs.statSync(jpg).size < 1000) errs.push(`missing/small sujet-${p}.jpg`);
      }
      for (let p = 1; p <= (cPages || 1); p++) {
        const jpg = path.join(docDir, `corrige-${p}.jpg`);
        if (!fs.existsSync(jpg) || fs.statSync(jpg).size < 1000) errs.push(`missing/small corrige-${p}.jpg`);
      }
      const zPath = path.join(docDir, `${tid}.zip`);
      const zCheck = inspectZipArchive(zPath);
      if (!zCheck.ok) {
        errs.push(zCheck.error);
      } else {
        const names = new Set(zCheck.files.map(f => f.name));
        const reqZip = ['sujet.tex', 'corrige.tex', 'bayan-exam.cls', 'sujet.pdf', 'corrige.pdf', 'README.txt'];
        const missingZip = reqZip.filter(f => !names.has(f));
        if (missingZip.length) errs.push(`ZIP missing [${missingZip.join(', ')}]`);
      }
    }

    const docMeta = exercisesData.docs[tid];
    if (!docMeta) {
      errs.push('missing docs[tid] in exercises.json');
    } else if (String(docMeta.macros || '').trim() !== '') {
      errs.push(`non-empty docs[tid].macros: "${docMeta.macros.slice(0, 60)}"`);
    }

    const exList = exosByDoc.get(tid) || [];
    if (exList.length === 0) {
      errs.push('no exercises exported in exercises.json');
    } else {
      for (const ex of exList) {
        if (ex.hasSolution !== true) errs.push(`${ex.id}: hasSolution !== true`);
        const taxRes = validateSeChapters(ex.chapters);
        if (!taxRes.ok) errs.push(`${ex.id}: ${taxRes.error}`);
        if (!ex.img) {
          errs.push(`${ex.id}: missing img`);
        } else {
          const imgFile = ex.img.startsWith('x/') ? ex.img.slice(2) : path.basename(ex.img);
          const base = imgFile.replace(/\.jpg$/, '');
          const imgPath = path.join(X_DIR, imgFile);
          const solPath = path.join(X_DIR, `${base}-s.jpg`);
          if (!fs.existsSync(imgPath) || fs.statSync(imgPath).size < 1000) {
            errs.push(`${ex.id}: missing/small ${imgFile}`);
          } else if (typeof ex.imgH === 'number' && ex.imgH > 0) {
            const dims = getJpegDimensions(fs.readFileSync(imgPath));
            if (dims && Math.abs(dims.height - Math.round(dims.width * ex.imgH)) > 2) {
              errs.push(`${ex.id}: imgH pixel mismatch`);
            }
          }
          if (!fs.existsSync(solPath) || fs.statSync(solPath).size < 1000) {
            errs.push(`${ex.id}: missing/small ${base}-s.jpg`);
          } else if (typeof ex.imgSH === 'number' && ex.imgSH > 0) {
            const dimsS = getJpegDimensions(fs.readFileSync(solPath));
            if (dimsS && Math.abs(dimsS.height - Math.round(dimsS.width * ex.imgSH)) > 2) {
              errs.push(`${ex.id}: imgSH pixel mismatch`);
            }
          }
          if (ratiosData[base] === undefined && ratiosData[imgFile] === undefined) {
            errs.push(`${ex.id}: missing _ratios.json entry for ${base}`);
          }
          if (ratiosData[`${base}-s`] === undefined) {
            errs.push(`${ex.id}: missing _ratios.json entry for ${base}-s`);
          }
        }
      }
    }

    recordTest(results, tierKey, `${tid}: platform catalog/ZIP/exercises/x-preview assets complete`,
      errs.length === 0, errs.slice(0, 4).join('; '), quietPass);
  }
}

// ---------------------------------------------------------------------
// Tier 4 Validators (E2E Platform, Composer, Idempotency, Guardrails)
// ---------------------------------------------------------------------
function validateProtectedGuardrails(results, tierKey) {
  for (const pf of PROTECTED_FILES) {
    const exists = fs.existsSync(pf.abs);
    if (!exists) {
      recordTest(results, tierKey, `Protected file intact: ${pf.label}`, false, 'file missing');
      continue;
    }
    const sz = fs.statSync(pf.abs).size;
    const h = sha256File(pf.abs);
    recordTest(results, tierKey, `Protected file intact: ${pf.label}`,
      sz === pf.size && h === pf.sha256,
      `size=${sz} (exp ${pf.size}), sha256=${h.slice(0, 12)} (exp ${pf.sha256.slice(0, 12)})`);
  }

  for (const pt of PROTECTED_TREES) {
    if (!fs.existsSync(pt.abs)) {
      recordTest(results, tierKey, `Protected tree intact: ${pt.label}`, false, 'directory missing');
      continue;
    }
    const tree = computeTreeHash(pt.abs);
    recordTest(results, tierKey, `Protected tree intact: ${pt.label}`,
      tree.count === pt.count && tree.sha256 === pt.sha256,
      `count=${tree.count} (exp ${pt.count}), sha256=${tree.sha256.slice(0, 12)} (exp ${pt.sha256.slice(0, 12)})`);
  }

  const swContent = fs.readFileSync(SW_PATH, 'utf8');
  const m = swContent.match(/(?:const|let|var)\s+(?:V|CACHE_NAME)\s*=\s*['"]([^'"]+)['"]/);
  const swVer = m ? m[1] : '';
  const swNum = /^bayan-v(\d+)$/.test(swVer) ? parseInt(swVer.slice(7), 10) : 0;
  recordTest(results, tierKey, `sw.js cache version >= bayan-v58 (found ${swVer})`, swNum >= 58, `found "${swVer}"`);

  const gitRev = spawnSync('git', ['-C', PLATFORM_ROOT, 'rev-parse', 'origin/main'], { encoding: 'utf8' });
  const originSha = (gitRev.stdout || '').trim();
  recordTest(results, tierKey, 'No git push executed (origin/main unchanged from baseline)',
    gitRev.status === 0 && originSha === ORIGIN_MAIN_BASELINE_SHA,
    `origin/main=${originSha} (baseline ${ORIGIN_MAIN_BASELINE_SHA})`);
}

function validateTaxonomyIdempotency(results, tierKey) {
  const beforeHash = sha256File(EXERCISES_PATH);
  const r = spawnSync('python', ['-m', 'tools.enrichment.taxonomy'], {
    cwd: PLATFORM_ROOT,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
    encoding: 'utf8',
  });
  const afterHash = sha256File(EXERCISES_PATH);
  const out = (r.stdout || '').trim();
  const ok = r.status === 0 && /0\s*تمرين حُدّث/.test(out) && beforeHash === afterHash;
  recordTest(results, tierKey, 'taxonomy.py is idempotent (0 updates, exercises.json unchanged)',
    ok, `exit=${r.status}, unchanged=${beforeHash === afterHash}, out="${out}"`);
}

function runTestComposerTemp(exerciseIds, results, tierKey, label) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bayan-composer-'));
  try {
    const r = spawnSync('python', [TEST_COMPOSER_PATH, tmpDir, '0', ...exerciseIds], {
      cwd: V12_ROOT,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      encoding: 'utf8',
    });
    const out = (r.stdout || '').trim();
    const ok = r.status === 0 && out.includes('sujet OK') && out.includes('corrige OK');
    recordTest(results, tierKey, label, ok, `exit=${r.status}, out="${out.replace(/\r?\n/g, ' | ')}"`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------
// Production Mode: Tiers 1 - 4 (targeting selected batch or all 80 topics)
// ---------------------------------------------------------------------
function runProductionTier1(results, batchCfg = getBatchConfig('all')) {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 1] Topic & File Completeness, Quality, Points & PDF Limits');
  console.log('=====================================================================');

  const existingIds = [];
  for (const spec of batchCfg.specs) {
    const tdir = path.join(TEMPLATES_DIR, spec.id);
    const pdfDir = path.join(T_DIR, spec.id);
    if (!fs.existsSync(tdir)) {
      recordTest(results, 'tier1', `${spec.id}: template directory exists`, false, `Missing ${tdir}`);
      continue;
    }
    existingIds.push(spec.id);
    const res = validateTemplateDirTier1(tdir, spec, pdfDir);
    recordTest(results, 'tier1', `${spec.id}: files, meta.json, QUALITY_3AS, solutions, points & PDF pages`,
      res.ok, res.errors.join('; '), true);
  }

  recordTest(results, 'tier1', `Exact ${batchCfg.expectedCount} target template directories exist (${existingIds.length}/${batchCfg.expectedCount})`,
    existingIds.length === batchCfg.expectedCount, `Found ${existingIds.length}/${batchCfg.expectedCount}`);

  if (existingIds.length > 0) {
    const r = spawnSync('python', [CHECK_PTS_PATH, ...existingIds], {
      cwd: V12_ROOT,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      encoding: 'utf8',
    });
    const badLines = (r.stdout || '').split(/\r?\n/).filter(l => l.startsWith('ERR '));
    recordTest(results, 'tier1', `check_pts.py passes for ${existingIds.length} target topics`,
      r.status === 0 && badLines.length === 0,
      badLines.slice(0, 5).join(' | ') || (r.stderr || '').slice(0, 200));
  }
}

async function runProductionTier2(results, batchCfg = getBatchConfig('all')) {
  console.log('\n=====================================================================');
  console.log(`▶ [TIER 2] Class Immutability, ${batchCfg.expectedPairs.length} Paired Visual Designs & murakkab`);
  console.log('=====================================================================');

  const clsOk1 = fs.existsSync(CLS_SOURCE_PATH) &&
    fs.statSync(CLS_SOURCE_PATH).size === EXPECTED_CLS_SIZE &&
    sha256File(CLS_SOURCE_PATH) === EXPECTED_CLS_SHA256;
  recordTest(results, 'tier2', 'bayan-exams/latex/bayan-exam.cls unmodified (40379 B, exact SHA256)',
    clsOk1, clsOk1 ? '' : 'size or SHA256 mismatch');

  if (fs.existsSync(CLS_SITE_PATH)) {
    const clsOk2 = fs.statSync(CLS_SITE_PATH).size === EXPECTED_CLS_SIZE &&
      sha256File(CLS_SITE_PATH) === EXPECTED_CLS_SHA256;
    recordTest(results, 'tier2', 'asatida/bayan-exam.cls matches bayan-exams/latex/bayan-exam.cls',
      clsOk2, clsOk2 ? '' : 'size or SHA256 mismatch');
  }

  const parsedItems = [];
  for (const spec of batchCfg.specs) {
    const tdir = path.join(TEMPLATES_DIR, spec.id);
    const sujetPath = path.join(tdir, 'sujet.tex');
    const metaPath = path.join(tdir, 'meta.json');
    if (!fs.existsSync(sujetPath) || !fs.existsSync(metaPath)) {
      recordTest(results, 'tier2', `${spec.id}: template readable for Tier 2 checks`, false, 'missing sujet.tex or meta.json');
      continue;
    }
    const tex = fs.readFileSync(sujetPath, 'utf8');
    let meta = null;
    try { meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')); } catch { meta = null; }

    const z1 = validateZone1Preamble(tex);
    const theme = extractThemePalette(tex);
    const z2 = analyzeZone2VisualWrapper(tex);
    const z3 = validateZone3AndNormexo(tex);

    const errs = [];
    if (!z1.ok) errs.push(`Zone1 preamble leakage: "${z1.leakage.slice(0, 80)}"`);
    if (!theme) errs.push('missing \\theme{...}');
    if (!z2.ok) errs.push(z2.error);
    if (!z3.ok) errs.push(...z3.errors);

    recordTest(results, 'tier2', `${spec.id}: Zone 1 clean, Zone 2 wrapper & \\theme, Zone 3 & normexo.js`,
      errs.length === 0, errs.join('; '), true);

    if (z3.normalized.length > 0) {
      parsedItems.push({
        id: spec.id,
        isBac: spec.isBac,
        meta,
        theme,
        zone2: z2,
        normalized: z3.normalized,
      });
    }
  }

  const pairCheck = validatePairsDistribution(parsedItems, batchCfg);
  recordTest(results, 'tier2',
    `${batchCfg.expectedPairs.length} paired visual designs ("مثنى مثنى"): pairs=${pairCheck.pairCount}/${batchCfg.expectedPairs.length} (2 each), themes=${pairCheck.themeCount}>=${batchCfg.minThemes}, wrappers=${pairCheck.wrapperCount}>=${batchCfg.minWrappers}`,
    pairCheck.ok && parsedItems.length === batchCfg.expectedCount,
    pairCheck.errors.join('; ') || (parsedItems.length !== batchCfg.expectedCount ? `only ${parsedItems.length}/${batchCfg.expectedCount} templates parsed` : ''));

  if (parsedItems.length > 0) {
    console.log(`    Compiling normalized exercises in murakkab mode for ${parsedItems.length} topics (parallel workers)...`);
    const compileResults = await compileMurakkabInBatches(parsedItems, 5);
    const failures = compileResults.filter(r => !r.ok);
    recordTest(results, 'tier2',
      `normexo.js + murakkab XeLaTeX compilation across all ${parsedItems.length} topics (0 errors, 0 Missing character)`,
      failures.length === 0 && parsedItems.length === batchCfg.expectedCount,
      failures.slice(0, 5).map(f => `${f.label}: ${f.error}`).join(' | '));
  }
}

function runProductionTier3(results, batchCfg = getBatchConfig('all')) {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 3] Hybrid Deduplication, SE Canonical Taxonomy & Platform Assets');
  console.log('=====================================================================');

  const batchIdSet = new Set(batchCfg.specs.map(s => s.id));
  const baseline = loadBaseline3asExercises(batchIdSet);
  recordTest(results, 'tier3',
    `Loaded ${baseline.templateCount} baseline 3as* templates (${baseline.exercises.length} exercises) for dedup`,
    baseline.templateCount >= 100 && baseline.exercises.length >= 600);

  const newIndexed = [];
  let loadedTemplates = 0;
  for (const spec of batchCfg.specs) {
    const tdir = path.join(TEMPLATES_DIR, spec.id);
    const sp = path.join(tdir, 'sujet.tex');
    const mp = path.join(tdir, 'meta.json');
    if (!fs.existsSync(sp) || !fs.existsSync(mp)) continue;
    loadedTemplates++;
    const tex = fs.readFileSync(sp, 'utf8');
    for (const ex of extractExercisesFromTex(tex)) {
      newIndexed.push(indexExerciseForDedup(spec.id, ex.n, ex.stmtOnly));
    }
    try {
      const meta = JSON.parse(fs.readFileSync(mp, 'utf8'));
      const tax = validateSeChapters(meta.chapters);
      recordTest(results, 'tier3', `${spec.id}: meta.json uses canonical 3AS SE chapters only`,
        tax.ok, tax.error || '', true);
    } catch (e) {
      recordTest(results, 'tier3', `${spec.id}: meta.json uses canonical 3AS SE chapters only`, false, e.message);
    }
  }

  recordTest(results, 'tier3', `All ${batchCfg.expectedCount} new templates loaded for deduplication (${loadedTemplates}/${batchCfg.expectedCount})`,
    loadedTemplates === batchCfg.expectedCount, `Only ${loadedTemplates}/${batchCfg.expectedCount} templates exist`);

  if (newIndexed.length > 0) {
    const dupHits = checkDeduplication(newIndexed, baseline.exercises);
    recordTest(results, 'tier3',
      `Hybrid deduplication (Rules D1-D4): 0 duplicate hits across ${newIndexed.length} new exercises vs ${baseline.exercises.length} baseline & internal pairs`,
      dupHits.length === 0 && loadedTemplates === batchCfg.expectedCount,
      dupHits.slice(0, 8).map(h => `[${h.scope}] ${h.a} <-> ${h.b} (${h.rules.join('+')})`).join(' | '));
  }

  validatePlatformAssetsForIds(batchCfg.specs.map(s => s.id), results, 'tier3', true);
}

function runProductionTier4(results, batchCfg = getBatchConfig('all')) {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 4] Platform E2E, Composer, Idempotency & Protected Guardrails');
  console.log('=====================================================================');

  const e2eRes = spawnSync(process.execPath, [path.join('tests', 'e2e_platform.test.js'), '--level', '3as'], {
    cwd: PLATFORM_ROOT,
    encoding: 'utf8',
  });
  recordTest(results, 'tier4', 'e2e_platform.test.js --level 3as exits 0',
    e2eRes.status === 0, (e2eRes.stderr || e2eRes.stdout || '').slice(-300));

  const compositeIds = batchCfg.composerIds;
  runTestComposerTemp(compositeIds, results, 'tier4',
    `test_composer.py compiles batch "${batchCfg.batch}" composite (${compositeIds.join(', ')})`);

  validateTaxonomyIdempotency(results, 'tier4');
  validateProtectedGuardrails(results, 'tier4');
}

// ---------------------------------------------------------------------
// Self-Test Mode (Baseline Read-Only + Synthetic Positive & 8 Negative Fixtures)
// ---------------------------------------------------------------------
function buildSyntheticFixtures(baseTmp) {
  // Valid minimal SE exercise statements & solutions (original unseen math!)
  const makeEx = (pts, title, expr, q1, q2, sol1, sol2) => {
    const p1 = (pts / 2).toFixed(2).replace(/\.00$/, '');
    const p2 = (pts - parseFloat(p1)).toFixed(2).replace(/\.00$/, '');
    return `\\begin{exercice}[${pts}][${title}]
${expr}
\\begin{questions}
  \\item ${q1}
  \\item ${q2}
\\end{questions}
\\begin{solution}
  ${sol1} \\pts{${p1}}\\\\
  ${sol2} \\pts{${p2}}
\\end{solution}
\\end{exercice}`;
  };

  const buildStandardSujet = ({ preambleExtra = '', theme = '\\theme[1E3A8A]{0D9488}', zone2 = '\\makeatletter\\def\\bx@exotitle#1{[#1]}\\makeatother', exBodyExtra = '' } = {}) => {
    const ex1 = makeEx(4, 'تغيرات عددية',
      'نعتبر المتتالية $(w_n)$ المعرّفة بـ $w_0=3$ و $w_{n+1}=\\dfrac{4w_n+5}{w_n+2}$ على $\\N$.',
      'احسب $w_1$ و $w_2$.',
      'أثبت بالتراجع أن $w_n > 2$ لكل $n\\in\\N$.',
      '$w_1=\\frac{17}{5}$ و $w_2=\\frac{93}{27}$.',
      'بالتراجع $w_{n+1}-2=\\frac{2w_n+1}{w_n+2}>0$.'
    );
    const ex2 = makeEx(4, 'احتمالات تجريبية',
      'يحتوي وعاء على $5$ كريات صفراء و $4$ كريات زرقاء. نسحب كريتين عشوائياً.',
      'احسب احتمال سحب كريتين من نفس اللون.',
      'عيّن قانون المتغير العشوائي لعدد الكريات الزرقاء.',
      '$P(A)=\\frac{\\binom{5}{2}+\\binom{4}{2}}{\\binom{9}{2}}=\\frac{16}{36}$.',
      '$P(X=0)=\\frac{10}{36}$ و $P(X=1)=\\frac{20}{36}$ و $P(X=2)=\\frac{6}{36}$.'
    );
    const ex3 = makeEx(4, 'تحويل نقطي',
      'في المستوي المركب نعتبر النقطتين $z_M=2+2\\im$ و $z_N=-2+2\\im$.',
      'اكتب $z_M$ و $z_N$ على الشكل الأسي.',
      'استنتج قيس الزاوية $(\\overrightarrow{OM};\\overrightarrow{ON})$.',
      '$z_M=2\\sqrt{2}\\e^{\\im\\frac{\\pi}{4}}$ و $z_N=2\\sqrt{2}\\e^{\\im\\frac{3\\pi}{4}}$.',
      'العمدة تساوي $\\frac{\\pi}{2}$.'
    );
    // 18+ items across 4 exercises (5 items per exercise)
    const ex4 = `\\begin{exercice}[8][مسألة تحليلية]
نعتبر الدالة $k$ المعرّفة على $\\R$ بـ $k(x)=(2x+3)\\e^{-2x}$. ${exBodyExtra}
\\begin{questions}
  \\item احسب $\\lim\\limits_{x\\to-\\infty}k(x)$ و $\\lim\\limits_{x\\to+\\infty}k(x)$.
  \\item ادرس اتجاه تغيّر الدالة $k$ على $\\R$.
  \\item عيّن معادلة المماس عند $x=0$.
  \\item بيّن أن $K(x)=-(x+2)\\e^{-2x}$ دالة أصلية لـ $k$.
  \\item احسب مساحة الحيّز على $[0;1]$.
  \\item استنتج تقعر المنحنى.
  \\item ناقش بيانياً حلول $k(x)=m$.
  \\item أنشئ المنحنى في معلم متعامد.
  \\item بيّن وجود حل وحيد للمعادلة $k(x)=1$.
  \\item احسب الحجم الدوراني حول محور الفواصل.
  \\item عيّن نقطة الانعطاف.
  \\item استنتج إشارة $k(x)$ على $\\R$.
\\end{questions}
\\begin{solution}
  النهايات: $-\\infty$ و $0$ \\pts{1.5}\\\\
  $k'(x)=(-4x-4)\\e^{-2x}$ \\pts{1.5}\\\\
  المماس: $y=-4x+3$ \\pts{1}\\\\
  $K'(x)=k(x)$ \\pts{1}\\\\
  التكامل والباقي \\pts{3}
\\end{solution}
\\end{exercice}`;

    return `\\documentclass[couleur]{bayan-exam}
${theme}
${preambleExtra}
\\etablissement{ثانوية نموذجية}
\\enseignant{أ. تجريبي}
\\anneescolaire{2026/2025}
\\niveau{3 علوم تجريبية}
\\duree{ساعتان}
\\titre{اختبار تجريبي تركيبي}
\\begin{document}
${zone2}
\\entete
${ex1}
${ex2}
${ex3}
${ex4}
\\finsujet
\\end{document}
`;
  };

  const buildBacSujet = () => {
    const s1 = [4, 4, 5, 7].map((pts, idx) => `\\begin{exercice}[${pts}][موضوع أول ${idx + 1}]
نعتبر العبارة $p_${idx + 1}(x)=(x+${idx + 3})\\e^{-3x}$.
\\begin{questions}
  \\item السؤال الأول.
  \\item السؤال الثاني.
  \\item السؤال الثالث.
  \\item السؤال الرابع.
\\end{questions}
\\begin{solution}
  الجواب الأول \\pts{${pts / 2}}\\\\
  الجواب الثاني \\pts{${pts / 2}}
\\end{solution}
\\end{exercice}`).join('\n');

    const s2 = [4, 4, 5, 7].map((pts, idx) => `\\begin{exercice}[${pts}][موضوع ثان ${idx + 1}]
نعتبر العبارة $q_${idx + 1}(x)=\\ln(x+${idx + 5})-x$.
\\begin{questions}
  \\item السؤال الأول.
  \\item السؤال الثاني.
  \\item السؤال الثالث.
  \\item السؤال الرابع.
\\end{questions}
\\begin{solution}
  الجواب الأول \\pts{${pts / 2}}\\\\
  الجواب الثاني \\pts{${pts / 2}}
\\end{solution}
\\end{exercice}`).join('\n');

    return `\\documentclass[bac]{bayan-exam}
\\theme[7C2D12]{B45309}
\\etablissement{ثانوية نموذجية}
\\enseignant{أ. تجريبي}
\\session{ماي 2026}
\\niveau{3 علوم تجريبية}
\\duree{03 سا و30 د}
\\titre{بكالوريا تجريبية نموذجية}
\\begin{document}
\\makeatletter\\AddToHook{shipout/background}{\\relax}\\makeatother
\\entete
\\sujetbac{الأول}
${s1}
\\finsujetbac{الأول}
\\sujetbac{الثاني}
${s2}
\\finsujetbac[]{الثاني}
\\end{document}
`;
  };

  const corrige = '\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n';

  // Positive 1: 3as-t1-se-01 (pair-01 A)
  const pos1Dir = path.join(baseTmp, 'pos-t1-01');
  fs.mkdirSync(pos1Dir, { recursive: true });
  fs.writeFileSync(path.join(pos1Dir, 'sujet.tex'), buildStandardSujet({
    theme: '\\theme[1E3A8A]{0D9488}',
    zone2: '\\makeatletter\\def\\bx@exotitle#1{[#1]}\\makeatother',
  }), 'utf8');
  fs.writeFileSync(path.join(pos1Dir, 'corrige.tex'), corrige, 'utf8');
  fs.writeFileSync(path.join(pos1Dir, 'meta.json'), JSON.stringify({
    id: '3as-t1-se-01',
    title: 'اختبار الفصل الأول — نموذج تركيبي 01',
    level: '3AS',
    stream: 'علوم تجريبية',
    type: 'اختبار',
    term: 1,
    duration: 'ساعتان',
    chapters: ['الدالة الأسية', 'المتتاليات العددية'],
    lang: 'ar',
    design: 'couleur',
    design_pair: 'pair-01',
    difficulty: 2,
    summary: 'موضوع تجريبي متكامل في الدالة الأسية والمتتاليات.',
  }), 'utf8');

  // Positive 2: 3as-t1-se-02 (pair-01 B)
  const pos2Dir = path.join(baseTmp, 'pos-t1-02');
  fs.mkdirSync(pos2Dir, { recursive: true });
  fs.writeFileSync(path.join(pos2Dir, 'sujet.tex'), buildStandardSujet({
    theme: '\\theme[1E3A8A]{0D9488}',
    zone2: '\\makeatletter\\def\\bx@exotitle#1{[#1]}\\makeatother',
  }), 'utf8');
  fs.writeFileSync(path.join(pos2Dir, 'corrige.tex'), corrige, 'utf8');
  fs.writeFileSync(path.join(pos2Dir, 'meta.json'), JSON.stringify({
    id: '3as-t1-se-02',
    title: 'اختبار الفصل الأول — نموذج تركيبي 02',
    level: '3AS',
    stream: 'علوم تجريبية',
    type: 'اختبار',
    term: 1,
    duration: 'ساعتان',
    chapters: ['الاشتقاقية ودراسة الدوال', 'الاحتمالات'],
    lang: 'ar',
    design: 'couleur',
    design_pair: 'pair-01',
    difficulty: 2,
    summary: 'موضوع تجريبي متكامل في الاشتقاقية والاحتمالات.',
  }), 'utf8');

  // Positive 3: 3as-bac-tajribi-se-01 (pair-31)
  const posBacDir = path.join(baseTmp, 'pos-bac-01');
  fs.mkdirSync(posBacDir, { recursive: true });
  fs.writeFileSync(path.join(posBacDir, 'sujet.tex'), buildBacSujet(), 'utf8');
  fs.writeFileSync(path.join(posBacDir, 'corrige.tex'), corrige, 'utf8');
  fs.writeFileSync(path.join(posBacDir, 'meta.json'), JSON.stringify({
    id: '3as-bac-tajribi-se-01',
    title: 'بكالوريا تجريبية — نموذج 01',
    level: '3AS',
    stream: 'علوم تجريبية',
    type: 'امتحان تجريبي',
    term: 3,
    duration: '03 سا و30 د',
    chapters: ['الدالة الأسية', 'الدالة اللوغاريتمية', 'الاحتمالات'],
    lang: 'ar',
    design: 'bac',
    design_pair: 'pair-31',
    difficulty: 3,
    summary: 'بكالوريا تجريبية بموضوعين (20+20 نقطة).',
  }), 'utf8');

  // Negative 1: Missing meta.json field + wrong id
  const neg1Dir = path.join(baseTmp, 'neg-1-meta');
  fs.mkdirSync(neg1Dir, { recursive: true });
  fs.writeFileSync(path.join(neg1Dir, 'sujet.tex'), buildStandardSujet(), 'utf8');
  fs.writeFileSync(path.join(neg1Dir, 'corrige.tex'), corrige, 'utf8');
  fs.writeFileSync(path.join(neg1Dir, 'meta.json'), JSON.stringify({
    id: 'wrong-id',
    title: 'نموذج ناقص',
    level: '3AS',
    stream: 'علوم تجريبية',
    type: 'اختبار',
    term: 1,
    chapters: ['الدالة الأسية'],
    lang: 'ar',
  }), 'utf8');

  // Negative 2: Point mismatch ([5] with \pts{2}+\pts{2})
  const neg2Dir = path.join(baseTmp, 'neg-2-pts');
  fs.mkdirSync(neg2Dir, { recursive: true });
  const badPtsTex = buildStandardSujet().replace('\\begin{exercice}[4][تغيرات عددية]', '\\begin{exercice}[5][تغيرات عددية]');
  fs.writeFileSync(path.join(neg2Dir, 'sujet.tex'), badPtsTex, 'utf8');
  fs.writeFileSync(path.join(neg2Dir, 'corrige.tex'), corrige, 'utf8');
  fs.writeFileSync(path.join(neg2Dir, 'meta.json'), fs.readFileSync(path.join(pos1Dir, 'meta.json')));

  // Negative 3: Preamble macro leakage (\newgeometry before \begin{document})
  const neg3Tex = buildStandardSujet({ preambleExtra: '\\newgeometry{margin=1.5cm}' });

  // Negative 4: Forbidden \includegraphics & المصدر: in exercise body
  const neg4Tex = buildStandardSujet({ exBodyExtra: '\\includegraphics{fig.png}\nالمصدر: بكالوريا 2020' });

  return { pos1Dir, pos2Dir, posBacDir, neg1Dir, neg2Dir, neg3Tex, neg4Tex };
}

async function runSelfTest(tierFilter, results) {
  console.log('\n=====================================================================');
  console.log('▶ [--self-test] Baseline + Synthetic Positive & 8 Negative Fixtures');
  console.log('=====================================================================');

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bayan-selftest-'));
  try {
    const fx = buildSyntheticFixtures(tmpRoot);

    if (tierFilter === 'all' || tierFilter === '1') {
      console.log('\n  [Self-Test Tier 1] Baseline read-only + synthetic +/- checks:');
      const baselineIds = ['3as-t1-ikhtibar-se', '3as-t2-ikhtibar-log', '3as-t3-ikhtibar-se', '3as-bac-se-01', '3as-bac-tajribi-se'];
      const r = spawnSync('python', [CHECK_PTS_PATH, ...baselineIds], {
        cwd: V12_ROOT,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        encoding: 'utf8',
      });
      recordTest(results, 'tier1', 'Baseline check_pts.py passes on 5 reference 3AS SE templates',
        r.status === 0, r.stdout || r.stderr);

      for (const bid of baselineIds) {
        const bTex = fs.readFileSync(path.join(TEMPLATES_DIR, bid, 'sujet.tex'), 'utf8');
        const bMeta = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, bid, 'meta.json'), 'utf8'));
        const q = validateQuality3AS(bTex, bMeta.type);
        const p = validatePdfLimits(path.join(T_DIR, bid, 'sujet.pdf'), path.join(T_DIR, bid, 'corrige.pdf'), bMeta.type);
        recordTest(results, 'tier1', `Baseline ${bid}: QUALITY_3AS + pdfinfo limits pass`,
          q.ok && p.ok, q.error || p.error || '');
      }

      const p1 = validateTemplateDirTier1(fx.pos1Dir, { id: '3as-t1-se-01', allowedTypes: ['اختبار'], term: 1 }, null);
      recordTest(results, 'tier1', 'Synthetic Positive (اختبار pair-01): Tier 1 validator passes',
        p1.ok, p1.errors.join('; '));

      const pb = validateTemplateDirTier1(fx.posBacDir, { id: '3as-bac-tajribi-se-01', allowedTypes: ['امتحان تجريبي'], term: 3 }, null);
      recordTest(results, 'tier1', 'Synthetic Positive (Mock Bac 20+20 pts): Tier 1 validator passes',
        pb.ok, pb.errors.join('; '));

      // Negative #1: Missing meta field / wrong id
      const n1 = validateTemplateDirTier1(fx.neg1Dir, { id: '3as-t1-se-01', allowedTypes: ['اختبار'], term: 1 }, null);
      recordTest(results, 'tier1', 'Negative Fixture #1 (missing meta field / wrong id) is CAUGHT',
        !n1.ok && n1.errors.some(e => e.includes('REQUIRED_META') || e.includes('!==')),
        n1.ok ? 'VACUOUS PASS: invalid meta was not rejected' : `caught: ${n1.errors.slice(0, 2).join('; ')}`);

      // Negative #2: Point mismatch
      const n2 = validateTemplateDirTier1(fx.neg2Dir, { id: '3as-t1-se-01', allowedTypes: ['اختبار'], term: 1 }, null);
      recordTest(results, 'tier1', 'Negative Fixture #2 (point mismatch [5] vs 4) is CAUGHT',
        !n2.ok && n2.errors.some(e => e.includes('solution sum') || e.includes('total')),
        n2.ok ? 'VACUOUS PASS: point mismatch was not rejected' : `caught: ${n2.errors.join('; ')}`);
    }

    if (tierFilter === 'all' || tierFilter === '2') {
      console.log('\n  [Self-Test Tier 2] Class hash, preamble, pairs, Zone 3, normexo + murakkab:');
      const clsOk = fs.statSync(CLS_SOURCE_PATH).size === EXPECTED_CLS_SIZE &&
        sha256File(CLS_SOURCE_PATH) === EXPECTED_CLS_SHA256;
      recordTest(results, 'tier2', 'bayan-exam.cls SHA256 & byte size verified', clsOk);

      const baseTex = fs.readFileSync(path.join(TEMPLATES_DIR, '3as-t1-ikhtibar-se', 'sujet.tex'), 'utf8');
      const baseZ1 = validateZone1Preamble(baseTex);
      const baseZ3 = validateZone3AndNormexo(baseTex);
      recordTest(results, 'tier2', 'Baseline 3as-t1-ikhtibar-se passes Zone 1 preamble + Zone 3 + normexo.js',
        baseZ1.ok && baseZ3.ok, baseZ1.leakage || baseZ3.errors.join('; '));

      // Positive synthetic 40-pair simulation (20+ themes & 20+ structural wrappers)
      const sim40 = [];
      for (let i = 1; i <= 40; i++) {
        const pairName = `pair-${pad2(i)}`;
        for (const suffix of ['a', 'b']) {
          sim40.push({
            id: `sim-${pairName}-${suffix}`,
            meta: { design: i % 2 === 0 ? 'couleur' : 'moderne', design_pair: pairName },
            theme: `10${pad2(i)}A|20${pad2(i)}B`,
            zone2: { ok: true, signature: `\\makeatletter\\def\\bx@variant${i}{}\\makeatother` },
          });
        }
      }
      const posPairs = validatePairsDistribution(sim40);
      const posPairsT1 = validatePairsDistribution(
        sim40.filter(x => x.meta.design_pair <= 'pair-10'),
        getBatchConfig('t1')
      );
      recordTest(results, 'tier2', 'Synthetic Positive (40 balanced pairs + --batch t1 10-pair slice) passes pair validator',
        posPairs.ok && posPairsT1.ok, [...posPairs.errors, ...posPairsT1.errors].join('; '));

      // Real XeLaTeX murakkab compilation of synthetic positive + baseline exercises in os.tmpdir()
      const posTex = fs.readFileSync(path.join(fx.pos1Dir, 'sujet.tex'), 'utf8');
      const posZ3 = validateZone3AndNormexo(posTex);
      const compileRes = await compileMurakkabInBatches([
        { id: 'baseline-3as-t1-ikhtibar-se', isBac: false, normalized: baseZ3.normalized },
        { id: 'synthetic-pos-3as-t1-se-01', isBac: false, normalized: posZ3.normalized },
      ], 2);
      const cFails = compileRes.filter(r => !r.ok);
      recordTest(results, 'tier2', 'Real normexo.js + murakkab XeLaTeX (sujet & corrige) passes in os.tmpdir()',
        cFails.length === 0, cFails.map(f => `${f.label}: ${f.error}`).join('; '));

      // Negative #3: Preamble leakage
      const n3 = validateZone1Preamble(fx.neg3Tex);
      recordTest(results, 'tier2', 'Negative Fixture #3 (preamble \\newgeometry leakage) is CAUGHT',
        !n3.ok && n3.leakage.includes('\\newgeometry'),
        n3.ok ? 'VACUOUS PASS: preamble leakage not caught' : `caught: ${n3.leakage}`);

      // Negative #4: Forbidden \includegraphics & المصدر:
      const n4 = validateZone3AndNormexo(fx.neg4Tex);
      recordTest(results, 'tier2', 'Negative Fixture #4 (forbidden \\includegraphics & المصدر:) is CAUGHT',
        !n4.ok && n4.errors.some(e => e.includes('\\includegraphics')) && n4.errors.some(e => e.includes('المصدر:')),
        n4.ok ? 'VACUOUS PASS: forbidden Zone 3 tokens not caught' : `caught: ${n4.errors.join('; ')}`);

      // Negative #5: Unbalanced design_pair (cardinality 1 and 3)
      const unbal = sim40.slice();
      unbal[1] = { ...unbal[1], meta: { ...unbal[1].meta, design_pair: 'pair-02' } }; // pair-01 has 1, pair-02 has 3
      const n5 = validatePairsDistribution(unbal);
      recordTest(results, 'tier2', 'Negative Fixture #5 (unbalanced design_pair cardinality 1 & 3) is CAUGHT',
        !n5.ok && n5.errors.some(e => e.includes('cardinality != 2')),
        n5.ok ? 'VACUOUS PASS: unbalanced pairs not caught' : `caught: ${n5.errors.join('; ')}`);
    }

    if (tierFilter === 'all' || tierFilter === '3') {
      console.log('\n  [Self-Test Tier 3] Hybrid dedup (Rules D1-D4), SE taxonomy & assets:');
      const baseline = loadBaseline3asExercises(TARGET_ID_SET);
      const hasBankMilaff = baseline.exercises.some(
        e => e.exId === '3as-studio-ikhtibar-milaff-al-archive#2' && e.defs.has('p(x)=x^3+2x-4')
      );
      const hasEnrichPy = baseline.exercises.some(e => e.exId.startsWith('enrich_3as:'));
      const parenProbeHits = checkDeduplication(
        [indexExerciseForDedup('probe-paren', 1, 'نضع \\(p(x) = x^3 + 2x - 4\\) على \\(\\R\\).')],
        baseline.exercises
      );
      const catchesParenProbe = parenProbeHits.some(
        h => h.b === '3as-studio-ikhtibar-milaff-al-archive#2' && h.rules.some(r => r.startsWith('D3'))
      );
      recordTest(results, 'tier3', `Baseline dedup index built (${baseline.templateCount} templates, ${baseline.exercises.length} exercises, bank.tex + \\(...\\) + enrich_3as.py verified)`,
        baseline.templateCount >= 138 && baseline.exercises.length >= 798 && hasBankMilaff && hasEnrichPy && catchesParenProbe,
        `templates=${baseline.templateCount}, exos=${baseline.exercises.length}, hasBankMilaff=${hasBankMilaff}, hasEnrichPy=${hasEnrichPy}, catchesParenProbe=${catchesParenProbe}`);

      // Positive unseen exercise + valid SE chapters
      const posTex = fs.readFileSync(path.join(fx.pos1Dir, 'sujet.tex'), 'utf8');
      const posIndexed = extractExercisesFromTex(posTex).map(e => indexExerciseForDedup('syn-pos', e.n, e.stmtOnly));
      const posHits = checkDeduplication(posIndexed, baseline.exercises);
      const posTax = validateSeChapters(['الدالة الأسية', 'المتتاليات العددية']);
      recordTest(results, 'tier3', 'Synthetic Positive (unseen exercises + SE chapters) yields 0 dedup hits & valid taxonomy',
        posHits.length === 0 && posTax.ok,
        posHits.map(h => `${h.a}<->${h.b}:${h.rules}`).join('; ') || posTax.error || '');

      // Negative #6: Rewritten duplicate exercise matching 3as-t3-ikhtibar-se#4 via Rule D3
      const rewrittenDupStmt = 'نعرّف الدالة العددية $f$ على مجموعة الأعداد الحقيقية بالعبارة $f(x)=(x+1)\\e^{-x}$ ثم نحسب مشتقتها $f\'(x)=-x\\e^{-x}$ وندرس تغيراتها.';
      const n6Idx = [indexExerciseForDedup('neg-6-rewritten', 1, rewrittenDupStmt)];
      const n6Hits = checkDeduplication(n6Idx, baseline.exercises);
      recordTest(results, 'tier3', 'Negative Fixture #6 (rewritten duplicate f(x)=(x+1)e^{-x}) is CAUGHT by Rule D3',
        n6Hits.some(h => h.b === '3as-t3-ikhtibar-se#4' && h.rules.some(r => r.startsWith('D3'))),
        n6Hits.length ? `hits: ${n6Hits.map(h => `${h.b}:${h.rules}`).join(', ')}` : 'VACUOUS PASS: rewritten duplicate missed');

      // Negative #7: Urn duplicate matching 3as-bac2026-se#1 via Rule D2/D4
      const urnDupStmt = 'يحتوي كيس على $9$ كريات متماثلة ولا نفرّق بينها باللمس منها: كريتان تحملان الرقم $1$ وأربع كريات تحمل الرقم $2$ وثلاث كريات تحمل الرقم $3$. نسحب عشوائياً ثلاث كريات في آن واحد، ثم نضيف $n$ كرية تحمل الرقم $1$ ونسحب كريتين.';
      const urnDupFull = urnDupStmt + ' $A$: سحب ثلاث كريات تحمل نفس الرقم، $B$: أرقامها مختلفة مثنى مثنى، $C$: مجموع أرقامها عدد زوجي. احسب $P(A)$ و $P(B)$ و $P(C)$ و $P(A\\cap C)=\\frac{1}{21}$. ليكن $X$ عدد الكريات التي تحمل الرقم $2$، عيّن قانون احتمال $X$ واحسب $E(X)$. ثم عيّن $n$ حتى يكون الاحتمال $\\frac{1}{5}$.';
      const n7Idx = [indexExerciseForDedup('neg-7-urn', 1, urnDupFull)];
      const n7Hits = checkDeduplication(n7Idx, baseline.exercises);
      recordTest(results, 'tier3', 'Negative Fixture #7 (9-ball urn duplicate matching 3as-bac2026-se#1) is CAUGHT by Rule D2/D4',
        n7Hits.some(h => h.b === '3as-bac2026-se#1' && h.rules.some(r => r.startsWith('D2') || r.startsWith('D4'))),
        n7Hits.length ? `hits: ${n7Hits.map(h => `${h.b}:${h.rules}`).join(', ')}` : 'VACUOUS PASS: urn duplicate missed');

      // Negative #8: Forbidden non-SE chapter
      const n8Tax = validateSeChapters(['الدالة الأسية', 'الحساب: القسمة في ℤ والموافقات']);
      recordTest(results, 'tier3', 'Negative Fixture #8 (forbidden chapter الحساب: القسمة في ℤ والموافقات) is CAUGHT',
        !n8Tax.ok && n8Tax.error.includes('forbidden non-SE chapter'),
        n8Tax.ok ? 'VACUOUS PASS: non-SE chapter allowed' : `caught: ${n8Tax.error}`);

      // Verify platform assets check on baseline clean SE subjects
      validatePlatformAssetsForIds(['3as-t1-ikhtibar-se', '3as-t3-ikhtibar-se'], results, 'tier3', false);
    }

    if (tierFilter === 'all' || tierFilter === '4') {
      console.log('\n  [Self-Test Tier 4] Platform E2E, Composer in os.tmpdir(), Idempotency & Guardrails:');
      const e2eRes = spawnSync(process.execPath, [path.join('tests', 'e2e_platform.test.js'), '--level', '3as'], {
        cwd: PLATFORM_ROOT,
        encoding: 'utf8',
      });
      recordTest(results, 'tier4', 'e2e_platform.test.js --level 3as passes on current baseline',
        e2eRes.status === 0, (e2eRes.stderr || e2eRes.stdout || '').slice(-250));

      runTestComposerTemp(
        ['3as-t1-ikhtibar-se#1', '3as-t2-ikhtibar-log#1', '3as-t3-ikhtibar-se#1', '3as-bac-tajribi-se#1'],
        results, 'tier4', 'test_composer.py compiles mixed baseline SE exercises in os.tmpdir()'
      );
      validateTaxonomyIdempotency(results, 'tier4');
      validateProtectedGuardrails(results, 'tier4');
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------
// Main Runner
// ---------------------------------------------------------------------
async function main() {
  const start = Date.now();
  const { tier, batch, selfTest } = parseCli(process.argv.slice(2));
  const batchCfg = getBatchConfig(batch);
  const results = createCollector();

  console.log('╔═════════════════════════════════════════════════════════════════════╗');
  console.log('║   BAYAN 3AS SE 80-TOPIC ENRICHMENT — OPAQUE-BOX E2E TEST SUITE      ║');
  console.log('╚═════════════════════════════════════════════════════════════════════╝');
  console.log(`Mode:      ${selfTest ? 'SELF-TEST (baseline + synthetic positive/negative fixtures)' : `BATCH VALIDATION (${batch}: ${batchCfg.expectedCount} target topics)`}`);
  console.log(`Tier:      ${tier}`);
  console.log(`Batch:     ${batch} (${batchCfg.expectedCount} target topics)`);
  console.log(`V12 Root:  ${V12_ROOT}`);

  if (selfTest) {
    await runSelfTest(tier, results);
  } else {
    if (tier === 'all' || tier === '1') runProductionTier1(results, batchCfg);
    if (tier === 'all' || tier === '2') await runProductionTier2(results, batchCfg);
    if (tier === 'all' || tier === '3') runProductionTier3(results, batchCfg);
    if (tier === 'all' || tier === '4') runProductionTier4(results, batchCfg);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  let totalTests = 0;
  let totalPassed = 0;
  let totalFailed = 0;

  console.log('\n=====================================================================');
  console.log('                      E2E SUITE SUMMARY                              ');
  console.log('=====================================================================');
  for (const key of ['tier1', 'tier2', 'tier3', 'tier4']) {
    const b = results[key];
    if (b.total > 0) {
      totalTests += b.total;
      totalPassed += b.passed;
      totalFailed += b.failed;
      const icon = b.failed === 0 ? '✔' : '✘';
      console.log(`  ${icon} ${b.name}: ${b.passed}/${b.total} passed (${b.failed} failed)`);
    }
  }
  console.log('---------------------------------------------------------------------');
  console.log(`  Total: ${totalPassed}/${totalTests} passed, ${totalFailed} failed in ${elapsed}s\n`);

  if (totalFailed > 0 || totalTests === 0) {
    console.error('✘ Suite FAILED:');
    for (const key of ['tier1', 'tier2', 'tier3', 'tier4']) {
      for (const err of results[key].errors.slice(0, 20)) {
        console.error(`  - [${key}] ${err}`);
      }
      if (results[key].errors.length > 20) {
        console.error(`  - [${key}] ... and ${results[key].errors.length - 20} more error(s)`);
      }
    }
    process.exit(1);
  }

  console.log('✔ All checks passed!');
  process.exit(0);
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
