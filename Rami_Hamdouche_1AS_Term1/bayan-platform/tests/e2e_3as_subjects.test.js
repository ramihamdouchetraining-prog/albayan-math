#!/usr/bin/env node
/* =====================================================================
   منصة البيان — اختبار التحقق الشامل (E2E) لمواضيع البكالوريا الـ 10 الجديدة
   ---------------------------------------------------------------------
   الملف: tests/e2e_3as_subjects.test.js
   التشغيل:
     node tests/e2e_3as_subjects.test.js            # تشغيل جميع المستويات (Tiers 1-4)
     node tests/e2e_3as_subjects.test.js --tier 1   # التحقق من وجود الملفات والأصول
     node tests/e2e_3as_subjects.test.js --tier 2   # التحقق من شروط الحدود (صفحتان، الصور، الأرشيف)
     node tests/e2e_3as_subjects.test.js --tier 3   # التحقق من تكامل البيانات (catalog, exercises, sw.js)
     node tests/e2e_3as_subjects.test.js --tier 4   # التحقق من عدم الانحدار واختبارات المنصة
     node tests/e2e_3as_subjects.test.js --subject 3as-bac-se-01
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ASATIDA_DIR = path.join(ROOT, 'asatida');
const T_DIR = path.join(ASATIDA_DIR, 't');
const X_DIR = path.join(ASATIDA_DIR, 'x');
const CATALOG_PATH = path.join(ASATIDA_DIR, 'data', 'catalog.json');
const EXERCISES_PATH = path.join(ASATIDA_DIR, 'data', 'exercises.json');
const SW_PATH = path.join(ROOT, 'sw.js');

// Parse CLI Arguments
const args = process.argv.slice(2);
function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}
const FILTER_TIER = getArg('--tier') ? parseInt(getArg('--tier'), 10) : null;
const FILTER_SUBJECT = getArg('--subject') || null;

// The 10 Target 3AS Subjects Specification
const EXPECTED_SUBJECTS = [
  { id: '3as-bac-se-01', stream: 'علوم تجريبية', streamKey: 'SE', level: '3AS', term: 3 },
  { id: '3as-bac-se-02', stream: 'علوم تجريبية', streamKey: 'SE', level: '3AS', term: 3 },
  { id: '3as-bac-se-03', stream: 'علوم تجريبية', streamKey: 'SE', level: '3AS', term: 3 },
  { id: '3as-bac-m-01', stream: 'رياضيات', streamKey: 'M', level: '3AS', term: 3 },
  { id: '3as-bac-m-02', stream: 'رياضيات', streamKey: 'M', level: '3AS', term: 3 },
  { id: '3as-bac-m-03', stream: 'رياضيات', streamKey: 'M', level: '3AS', term: 3 },
  { id: '3as-bac-tm-01', stream: 'تقني رياضي', streamKey: 'TM', level: '3AS', term: 3 },
  { id: '3as-bac-tm-02', stream: 'تقني رياضي', streamKey: 'TM', level: '3AS', term: 3 },
  { id: '3as-bac-ge-01', stream: 'تسيير واقتصاد', streamKey: 'GE', level: '3AS', term: 3 },
  { id: '3as-bac-ge-02', stream: 'تسيير واقتصاد', streamKey: 'GE', level: '3AS', term: 3 },
];

const subjectsToTest = FILTER_SUBJECT
  ? EXPECTED_SUBJECTS.filter(s => s.id === FILTER_SUBJECT)
  : EXPECTED_SUBJECTS;

// Test Results Collector
const results = {
  tier1: { name: 'Tier 1: Feature Coverage (Files & Assets Existence)', total: 0, passed: 0, failed: 0, errors: [] },
  tier2: { name: 'Tier 2: Boundary & Corner Cases (2 Pages, Dimensions, ZIP Integrity)', total: 0, passed: 0, failed: 0, errors: [] },
  tier3: { name: 'Tier 3: Cross-Feature Integration (catalog.json, exercises.json, sw.js)', total: 0, passed: 0, failed: 0, errors: [] },
  tier4: { name: 'Tier 4: Real-World Acceptance & Non-Regression', total: 0, passed: 0, failed: 0, errors: [] },
};

function recordTest(tierKey, testName, isOk, errorMsg = '') {
  const t = results[tierKey];
  t.total++;
  if (isOk) {
    t.passed++;
    console.log(`    ✔ PASS: ${testName}`);
  } else {
    t.failed++;
    const formatted = `✘ FAIL: ${testName} → ${errorMsg}`;
    t.errors.push(formatted);
    console.log(`    ${formatted}`);
  }
}

// ---------------------------------------------------------------------
// Utility: CRC32 Table & Calculation
// ---------------------------------------------------------------------
const crcTable = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();

function calculateCrc32(buf) {
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ (-1)) >>> 0;
}

// ---------------------------------------------------------------------
// Utility: JPEG Dimensions Extractor
// ---------------------------------------------------------------------
function getJpegDimensions(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xFF || buf[1] !== 0xD8) {
    return null;
  }
  let offset = 2;
  while (offset < buf.length - 8) {
    if (buf[offset] !== 0xFF) break;
    const marker = buf[offset + 1];
    // Baseline & Progressive SOF markers (SOF0..SOF2, SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15)
    if (
      (marker >= 0xC0 && marker <= 0xC3) ||
      (marker >= 0xC5 && marker <= 0xC7) ||
      (marker >= 0xC9 && marker <= 0xCB) ||
      (marker >= 0xCD && marker <= 0xCF)
    ) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      return { width, height };
    }
    const len = buf.readUInt16BE(offset + 2);
    offset += 2 + len;
  }
  return null;
}

// ---------------------------------------------------------------------
// Utility: PDF Page Count via pdfinfo
// ---------------------------------------------------------------------
function getPdfPageCount(pdfPath) {
  try {
    const stdout = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const match = stdout.match(/Pages:\s+(\d+)/);
    return match ? parseInt(match[1], 10) : -1;
  } catch (err) {
    return -1;
  }
}

// ---------------------------------------------------------------------
// Utility: ZIP Inspection & CRC Verification
// ---------------------------------------------------------------------
function inspectZipArchive(zipPath) {
  const buf = fs.readFileSync(zipPath);
  // Search for EOCD from end of file
  let eocd = -1;
  const maxSearch = Math.min(buf.length, 65557);
  for (let i = buf.length - 22; i >= buf.length - maxSearch; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) {
    return { ok: false, error: 'Not a valid ZIP archive (missing EOCD header)' };
  }

  const cdCount = buf.readUInt16LE(eocd + 8);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  let pos = cdOffset;
  const files = [];

  for (let i = 0; i < cdCount; i++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      return { ok: false, error: `Corrupted central directory record at index ${i}` };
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

    // Validate against local header
    if (locOffset + 30 > buf.length || buf.readUInt32LE(locOffset) !== 0x04034b50) {
      return { ok: false, error: `Invalid local header signature for file "${name}"` };
    }
    const locNameLen = buf.readUInt16LE(locOffset + 26);
    const locExtraLen = buf.readUInt16LE(locOffset + 28);
    const dataStart = locOffset + 30 + locNameLen + locExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);

    let uncompressedData;
    try {
      if (method === 8) {
        uncompressedData = zlib.inflateRawSync(compData);
      } else if (method === 0) {
        uncompressedData = compData;
      } else {
        return { ok: false, error: `Unsupported compression method (${method}) for "${name}"` };
      }
    } catch (e) {
      return { ok: false, error: `Decompression failed for "${name}": ${e.message}` };
    }

    if (uncompressedData.length !== uncompSize) {
      return { ok: false, error: `Uncompressed size mismatch for "${name}": expected ${uncompSize}, got ${uncompressedData.length}` };
    }

    const calculatedCrc = calculateCrc32(uncompressedData);
    if (calculatedCrc !== expectedCrc) {
      return { ok: false, error: `CRC32 mismatch for "${name}": expected 0x${expectedCrc.toString(16)}, computed 0x${calculatedCrc.toString(16)}` };
    }

    files.push({ name, size: uncompSize, crc: expectedCrc });
  }

  return { ok: true, files };
}

// =====================================================================
// TIER 1: Feature Coverage (Files & Assets Existence)
// =====================================================================
function runTier1() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 1] Feature Coverage — 10 New 3AS Subjects & Asset Inventory');
  console.log('=====================================================================');

  for (const sub of subjectsToTest) {
    console.log(`\n  Checking Subject [${sub.id}] (${sub.stream}):`);
    const docDir = path.join(T_DIR, sub.id);

    // 1. Directory exists
    const dirExists = fs.existsSync(docDir) && fs.statSync(docDir).isDirectory();
    recordTest('tier1', `${sub.id}: Subject directory exists`, dirExists, `Missing folder ${docDir}`);

    // 2. sujet.tex exists
    const sujetTexPath = path.join(docDir, 'sujet.tex');
    const texExists = fs.existsSync(sujetTexPath) && fs.statSync(sujetTexPath).size > 100;
    recordTest('tier1', `${sub.id}: sujet.tex exists and is non-empty`, texExists, `Missing or empty ${sujetTexPath}`);

    // 3. sujet.pdf exists
    const sujetPdfPath = path.join(docDir, 'sujet.pdf');
    const pdfExists = fs.existsSync(sujetPdfPath) && fs.statSync(sujetPdfPath).size > 1000;
    recordTest('tier1', `${sub.id}: sujet.pdf exists and is non-empty`, pdfExists, `Missing or empty ${sujetPdfPath}`);

    // 4. corrige.pdf exists
    const corrPdfPath = path.join(docDir, 'corrige.pdf');
    const corrPdfExists = fs.existsSync(corrPdfPath) && fs.statSync(corrPdfPath).size > 1000;
    recordTest('tier1', `${sub.id}: corrige.pdf exists and is non-empty`, corrPdfExists, `Missing or empty ${corrPdfPath}`);

    // 5. Previews exist: sujet-1.jpg and sujet-2.jpg
    const s1 = path.join(docDir, 'sujet-1.jpg');
    const s2 = path.join(docDir, 'sujet-2.jpg');
    const s1Exists = fs.existsSync(s1) && fs.statSync(s1).size > 1000;
    const s2Exists = fs.existsSync(s2) && fs.statSync(s2).size > 1000;
    recordTest('tier1', `${sub.id}: sujet-1.jpg and sujet-2.jpg exist`, s1Exists && s2Exists,
      `Previews missing or empty (s1: ${s1Exists}, s2: ${s2Exists})`);

    // 6. Previews exist: corrige-*.jpg (at least corrige-1.jpg)
    const c1 = path.join(docDir, 'corrige-1.jpg');
    const c1Exists = fs.existsSync(c1) && fs.statSync(c1).size > 1000;
    recordTest('tier1', `${sub.id}: corrige previews (at least corrige-1.jpg) exist`, c1Exists,
      `Missing or empty ${c1}`);

    // 7. Zip archive exists
    const zipPath = path.join(docDir, `${sub.id}.zip`);
    const zipExists = fs.existsSync(zipPath) && fs.statSync(zipPath).size > 1000;
    recordTest('tier1', `${sub.id}: ${sub.id}.zip package exists and is non-empty`, zipExists,
      `Missing or empty ${zipPath}`);
  }
}

// =====================================================================
// TIER 2: Boundary & Corner Cases (2-Page Limit, Preview Dims, ZIP Integrity)
// =====================================================================
function runTier2() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 2] Boundary & Corner Cases — Strict 2-Page Limit & Data Integrity');
  console.log('=====================================================================');

  for (const sub of subjectsToTest) {
    console.log(`\n  Boundary & Integrity Checks for [${sub.id}]:`);
    const docDir = path.join(T_DIR, sub.id);
    const sujetPdfPath = path.join(docDir, 'sujet.pdf');
    const corrPdfPath = path.join(docDir, 'corrige.pdf');
    const zipPath = path.join(docDir, `${sub.id}.zip`);

    // 1. Strict 2-page constraint on sujet.pdf
    if (fs.existsSync(sujetPdfPath)) {
      const pageCount = getPdfPageCount(sujetPdfPath);
      recordTest('tier2', `${sub.id}: sujet.pdf has EXACTLY 2 pages`, pageCount === 2,
        `Expected 2 pages, got ${pageCount}`);
    } else {
      recordTest('tier2', `${sub.id}: sujet.pdf has EXACTLY 2 pages`, false, 'File does not exist');
    }

    // 2. Corrige page count >= 2
    if (fs.existsSync(corrPdfPath)) {
      const corrPageCount = getPdfPageCount(corrPdfPath);
      recordTest('tier2', `${sub.id}: corrige.pdf has >= 2 pages`, corrPageCount >= 2,
        `Expected >= 2 pages, got ${corrPageCount}`);
    } else {
      recordTest('tier2', `${sub.id}: corrige.pdf has >= 2 pages`, false, 'File does not exist');
    }

    // 3. Preview dimensions & byte sizes (109 DPI width ≈ 900px)
    if (fs.existsSync(docDir)) {
      const previewFiles = fs.readdirSync(docDir).filter(f => f.endsWith('.jpg'));
      let allDimsOk = previewFiles.length > 0;
      let dimError = previewFiles.length === 0 ? 'No preview JPEG files found in directory' : '';

      for (const pf of previewFiles) {
        const fullPf = path.join(docDir, pf);
        const fsize = fs.statSync(fullPf).size;
        if (fsize < 15000) {
          allDimsOk = false;
          dimError = `${pf} file size too small (${fsize} bytes < 15KB)`;
          break;
        }
        const dims = getJpegDimensions(fs.readFileSync(fullPf));
        if (!dims) {
          allDimsOk = false;
          dimError = `${pf} has invalid JPEG SOF marker or corrupted header`;
          break;
        }
        // Check width ≈ 900px (tolerance 890 - 915 px for standard 109 DPI A4)
        if (dims.width < 890 || dims.width > 915) {
          allDimsOk = false;
          dimError = `${pf} unexpected width: ${dims.width}px (expected ~900px)`;
          break;
        }
        // Check aspect ratio ≈ 1.414 (tolerance 1.35 - 1.45)
        const ratio = dims.height / dims.width;
        if (ratio < 1.35 || ratio > 1.45) {
          allDimsOk = false;
          dimError = `${pf} unexpected aspect ratio: ${ratio.toFixed(3)} (height=${dims.height}, width=${dims.width})`;
          break;
        }
      }

      recordTest('tier2', `${sub.id}: Preview images valid dimensions (~900px, 109 DPI) & byte sizes`,
        allDimsOk, dimError);
    } else {
      recordTest('tier2', `${sub.id}: Preview images valid dimensions & byte sizes`, false, 'Directory does not exist');
    }

    // 4. ZIP archive integrity & file contents
    if (fs.existsSync(zipPath)) {
      const zipInspection = inspectZipArchive(zipPath);
      if (!zipInspection.ok) {
        recordTest('tier2', `${sub.id}: ZIP archive valid & uncorrupted`, false, zipInspection.error);
      } else {
        const filenames = zipInspection.files.map(f => f.name);
        const requiredFilesInZip = ['sujet.tex', 'sujet.pdf', 'corrige.pdf', 'bayan-exam.cls', 'README.txt'];
        const missingFromZip = requiredFilesInZip.filter(r => !filenames.includes(r));
        const hasAllFiles = missingFromZip.length === 0;

        recordTest('tier2', `${sub.id}: ZIP archive valid, uncorrupted & contains required files`,
          hasAllFiles, `Missing files in zip: ${missingFromZip.join(', ')}`);
      }
    } else {
      recordTest('tier2', `${sub.id}: ZIP archive valid & uncorrupted`, false, 'Zip file does not exist');
    }
  }
}

// =====================================================================
// TIER 3: Cross-Feature Integration (catalog.json, exercises.json, sw.js)
// =====================================================================
function runTier3() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 3] Cross-Feature Integration — catalog.json, exercises.json & Service Worker');
  console.log('=====================================================================');

  // 1. catalog.json checks
  console.log('\n  1. Checking asatida/data/catalog.json:');
  let catalog = null;
  try {
    const rawCatalog = fs.readFileSync(CATALOG_PATH, 'utf8');
    catalog = JSON.parse(rawCatalog);
    recordTest('tier3', 'catalog.json is valid JSON', true);
  } catch (err) {
    recordTest('tier3', 'catalog.json is valid JSON', false, err.message);
  }

  if (catalog && Array.isArray(catalog.templates)) {
    for (const sub of subjectsToTest) {
      const entry = catalog.templates.find(t => t.id === sub.id);
      if (!entry) {
        recordTest('tier3', `${sub.id} registered in catalog.json`, false, 'Entry not found in catalog.templates');
        continue;
      }

      // Check metadata
      const metaMatches =
        entry.id === sub.id &&
        entry.level === '3AS' &&
        entry.stream === sub.stream &&
        entry.term === 3 &&
        entry.type === 'اختبار' &&
        entry.design === 'bac';
      recordTest('tier3', `${sub.id} catalog metadata matches spec`, metaMatches,
        `Metadata mismatch: stream=${entry.stream}, level=${entry.level}, term=${entry.term}, type=${entry.type}, design=${entry.design}`);

      // Check pages
      const pagesMatch =
        entry.pages &&
        entry.pages.sujet === 2 &&
        typeof entry.pages.corrige === 'number' &&
        entry.pages.corrige >= 2;
      recordTest('tier3', `${sub.id} catalog page counts match (sujet=2, corrige>=2)`, pagesMatch,
        `Pages mismatch: ${JSON.stringify(entry.pages)}`);

      // Check previews
      const previewsMatch =
        entry.previews &&
        Array.isArray(entry.previews.sujet) &&
        entry.previews.sujet.length === 2 &&
        entry.previews.sujet[0] === 'sujet-1.jpg' &&
        entry.previews.sujet[1] === 'sujet-2.jpg' &&
        Array.isArray(entry.previews.corrige) &&
        entry.previews.corrige.length === entry.pages.corrige;
      recordTest('tier3', `${sub.id} catalog previews match disk files and page counts`, previewsMatch,
        `Previews mismatch: ${JSON.stringify(entry.previews)}`);

      // Check zip path and zipSize
      const zipPath = path.join(T_DIR, sub.id, `${sub.id}.zip`);
      const diskZipSize = fs.existsSync(zipPath) ? fs.statSync(zipPath).size : -1;
      const zipMatches =
        entry.zip === `t/${sub.id}/${sub.id}.zip` &&
        entry.zipSize > 0 &&
        (diskZipSize === -1 || entry.zipSize === diskZipSize);
      recordTest('tier3', `${sub.id} catalog zip path and size match disk archive`, zipMatches,
        `Catalog zip: ${entry.zip}, zipSize: ${entry.zipSize}, diskSize: ${diskZipSize}`);

      // Check stats
      const statsMatch =
        entry.stats &&
        entry.stats.exercises >= 4 &&
        entry.stats.questions >= 18;
      recordTest('tier3', `${sub.id} stats satisfy 3AS quality charter (exos>=4, questions>=18)`, statsMatch,
        `Stats: ${JSON.stringify(entry.stats)}`);
    }
  }

  // 2. exercises.json & asatida/x/ checks
  console.log('\n  2. Checking asatida/data/exercises.json & asatida/x/ previews:');
  let exercisesData = null;
  try {
    const rawExercises = fs.readFileSync(EXERCISES_PATH, 'utf8');
    exercisesData = JSON.parse(rawExercises);
    recordTest('tier3', 'exercises.json is valid JSON', true);
  } catch (err) {
    recordTest('tier3', 'exercises.json is valid JSON', false, err.message);
  }

  if (exercisesData && exercisesData.docs && Array.isArray(exercisesData.exercises)) {
    for (const sub of subjectsToTest) {
      // Check doc entry
      const docEntry = exercisesData.docs[sub.id];
      const docOk =
        docEntry &&
        docEntry.level === '3AS' &&
        docEntry.stream === sub.stream &&
        docEntry.thumb === `t/${sub.id}/sujet-1.jpg`;
      recordTest('tier3', `${sub.id} documented in exercises.json docs object`, !!docOk,
        docEntry ? `Doc entry mismatch: ${JSON.stringify(docEntry)}` : 'Doc entry missing');

      // Check 4 modular exercises
      const subExos = exercisesData.exercises.filter(e => e.doc === sub.id);
      const has4Exos = subExos.length === 4;
      recordTest('tier3', `${sub.id} has exactly 4 modular exercises indexed`, has4Exos,
        `Found ${subExos.length} exercises (expected 4)`);

      // For each exercise, check fields and corresponding image in asatida/x/
      for (let n = 1; n <= 4; n++) {
        const exo = subExos.find(e => e.n === n || e.id === `${sub.id}#${n}`);
        const exoExists = !!exo;
        if (!exoExists) {
          recordTest('tier3', `${sub.id} exercise #${n} indexed properly`, false, `Exercise #${n} missing`);
          continue;
        }

        const validFields =
          exo.id === `${sub.id}#${n}` &&
          Array.isArray(exo.chapters) &&
          exo.chapters.length > 0 &&
          typeof exo.questions === 'number' &&
          exo.questions >= 1 &&
          typeof exo.tex === 'string' &&
          exo.tex.length > 20 &&
          typeof exo.img === 'string' &&
          exo.img.startsWith('x/') &&
          typeof exo.imgH === 'number' &&
          exo.imgH > 0;

        recordTest('tier3', `${sub.id} exercise #${n} valid schema (chapters, questions, tex, img)`, validFields,
          `Invalid exercise schema: ${JSON.stringify(exo)}`);

        // Check image file on disk in asatida/x/
        if (exo && exo.img) {
          const imgFilename = path.basename(exo.img);
          const imgDiskPath = path.join(X_DIR, imgFilename);
          const imgExists = fs.existsSync(imgDiskPath) && fs.statSync(imgDiskPath).size > 1000;
          recordTest('tier3', `${sub.id} exercise #${n} preview image exists at asatida/${exo.img}`, imgExists,
            `Missing image ${imgDiskPath}`);
        }
      }
    }
  }

  // 3. Service Worker Version Upgrade check
  console.log('\n  3. Checking sw.js Service Worker Version:');
  try {
    const swContent = fs.readFileSync(SW_PATH, 'utf8');
    const versionMatch = swContent.match(/(?:const|let|var)\s+V\s*=\s*['"]([^'"]+)['"]/);
    const currentVersion = versionMatch ? versionMatch[1] : null;
    const isUpgraded = /^bayan-v\d+$/.test(currentVersion || '') && +currentVersion.slice(7) >= 30;   // any version from v30 up: bumps never need a test edit
    recordTest('tier3', 'sw.js cache version is bayan-v30 or later', isUpgraded,
      `Expected bayan-v30 or later, found '${currentVersion}'`);
  } catch (err) {
    recordTest('tier3', 'sw.js cache version is bayan-v30 or later', false, err.message);
  }
}

// =====================================================================
// TIER 4: Real-World Acceptance & Non-Regression
// =====================================================================
function runTier4() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 4] Real-World Acceptance & Non-Regression Suite');
  console.log('=====================================================================');

  // 1. node tools/check_questions.js
  console.log('\n  1. Executing: node tools/check_questions.js');
  const cqResult = spawnSync(process.execPath, ['tools/check_questions.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const cqPassed = cqResult.status === 0;
  recordTest('tier4', 'tools/check_questions.js passes with 0 errors', cqPassed,
    cqPassed ? '' : (cqResult.stderr || cqResult.stdout || `Exit code ${cqResult.status}`));
  if (cqPassed) {
    console.log('     ' + (cqResult.stdout || '').trim().split('\n').slice(-2).join('\n     '));
  }

  // 2. node tests/bac.test.js
  console.log('\n  2. Executing: node tests/bac.test.js');
  const bacResult = spawnSync(process.execPath, ['tests/bac.test.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const bacPassed = bacResult.status === 0;
  recordTest('tier4', 'tests/bac.test.js passes with 0 errors', bacPassed,
    bacPassed ? '' : (bacResult.stderr || bacResult.stdout || `Exit code ${bacResult.status}`));
  if (bacPassed) {
    console.log('     ' + (bacResult.stdout || '').trim().split('\n').slice(-1).join(''));
  }

  // 3. node tests/bank.test.js
  console.log('\n  3. Executing: node tests/bank.test.js');
  const bankResult = spawnSync(process.execPath, ['tests/bank.test.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const bankPassed = bankResult.status === 0;
  recordTest('tier4', 'tests/bank.test.js passes with 0 errors', bankPassed,
    bankPassed ? '' : (bankResult.stderr || bankResult.stdout || `Exit code ${bankResult.status}`));
  if (bankPassed) {
    console.log('     ' + (bankResult.stdout || '').trim().split('\n').slice(-1).join(''));
  }
}

// =====================================================================
// MAIN RUNNER
// =====================================================================
function main() {
  console.log('╔═════════════════════════════════════════════════════════════════════╗');
  console.log('║   BAYAN PLATFORM — 10 NEW 3AS SUBJECTS E2E VERIFICATION SUITE       ║');
  console.log('╚═════════════════════════════════════════════════════════════════════╝');
  console.log(`Root Directory: ${ROOT}`);
  console.log(`Target Subjects: ${subjectsToTest.map(s => s.id).join(', ')}`);
  if (FILTER_TIER) console.log(`Selected Tier: Tier ${FILTER_TIER} only`);

  const startTime = Date.now();

  if (!FILTER_TIER || FILTER_TIER === 1) runTier1();
  if (!FILTER_TIER || FILTER_TIER === 2) runTier2();
  if (!FILTER_TIER || FILTER_TIER === 3) runTier3();
  if (!FILTER_TIER || FILTER_TIER === 4) runTier4();

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  // Summary
  console.log('\n=====================================================================');
  console.log('                      TEST SUITE SUMMARY                             ');
  console.log('=====================================================================');

  let totalTests = 0;
  let totalPassed = 0;
  let totalFailed = 0;

  const activeTiers = FILTER_TIER ? [`tier${FILTER_TIER}`] : ['tier1', 'tier2', 'tier3', 'tier4'];

  for (const tKey of activeTiers) {
    const t = results[tKey];
    totalTests += t.total;
    totalPassed += t.passed;
    totalFailed += t.failed;
    const statusIcon = t.failed === 0 ? '✔' : '✘';
    console.log(`  ${statusIcon} ${t.name}: ${t.passed}/${t.total} passed (${t.failed} failed)`);
  }

  console.log('---------------------------------------------------------------------');
  console.log(`  Total: ${totalPassed}/${totalTests} passed, ${totalFailed} failed in ${duration}s`);

  if (totalFailed > 0) {
    console.log('\n=====================================================================');
    console.log('                      FAILED ASSERTIONS LIST                         ');
    console.log('=====================================================================');
    for (const tKey of activeTiers) {
      const t = results[tKey];
      if (t.errors.length > 0) {
        console.log(`\n  [${t.name}]:`);
        t.errors.forEach(e => console.log(`    ${e}`));
      }
    }
    console.log('\n=====================================================================');
  }

  process.exit(totalFailed === 0 ? 0 : 1);
}

main();
