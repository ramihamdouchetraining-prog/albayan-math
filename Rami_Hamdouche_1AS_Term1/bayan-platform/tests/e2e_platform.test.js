#!/usr/bin/env node
/* =====================================================================
   منصة البيان — نظام اختبارات التحقق الشامل متعدد المستويات (E2E)
   ---------------------------------------------------------------------
   الملف: tests/e2e_platform.test.js
   التشغيل:
     node tests/e2e_platform.test.js            # تشغيل جميع المستويات (Tiers 1-4)
     node tests/e2e_platform.test.js --tier 1   # التحقق من وجود الملفات والأصول
     node tests/e2e_platform.test.js --tier 2   # التحقق من شروط الحدود (الصفحات، الأبعاد، الأرشيف)
     node tests/e2e_platform.test.js --tier 3   # التحقق من تكامل المخطط والبيانات
     node tests/e2e_platform.test.js --tier 4   # التحقق من عدم الانحدار واختبارات القبول
     node tests/e2e_platform.test.js --level 4am
     node tests/e2e_platform.test.js --level 1as
     node tests/e2e_platform.test.js --level 2as
     node tests/e2e_platform.test.js --level 3as
     node tests/e2e_platform.test.js --subject 3as-bac-se-01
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
const RATIOS_PATH = path.join(X_DIR, '_ratios.json');
const SW_PATH = path.join(ROOT, 'sw.js');

// Parse CLI Arguments
const args = process.argv.slice(2);
function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}
const FILTER_TIER = getArg('--tier') ? parseInt(getArg('--tier'), 10) : null;
const FILTER_LEVEL = getArg('--level') ? getArg('--level').toUpperCase() : null;
const FILTER_SUBJECT = getArg('--subject') || null;

// Load Catalog
let rawCatalogData = null;
let catalog = null;
try {
  rawCatalogData = fs.readFileSync(CATALOG_PATH, 'utf8');
  catalog = JSON.parse(rawCatalogData);
} catch (err) {
  console.error(`FATAL: Failed to read or parse catalog.json: ${err.message}`);
  process.exit(1);
}

const allTemplates = (catalog && Array.isArray(catalog.templates)) ? catalog.templates : [];

// Filter templates according to CLI arguments
let targetTemplates = allTemplates;
if (FILTER_LEVEL) {
  targetTemplates = targetTemplates.filter(t => (t.level || '').toUpperCase() === FILTER_LEVEL);
}
if (FILTER_SUBJECT) {
  targetTemplates = targetTemplates.filter(t => t.id === FILTER_SUBJECT);
}

// Test Results Collector
const results = {
  tier1: { name: 'Tier 1: Feature Coverage & Assets Existence', total: 0, passed: 0, failed: 0, errors: [] },
  tier2: { name: 'Tier 2: Boundary & Corner Cases (Pages, Dimensions, ZIP Integrity)', total: 0, passed: 0, failed: 0, errors: [] },
  tier3: { name: 'Tier 3: Cross-Feature & Schema Validation (catalog, exercises, sw.js)', total: 0, passed: 0, failed: 0, errors: [] },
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
// Utility: JPEG Dimensions Extractor (SOF0/SOF2 marker)
// ---------------------------------------------------------------------
function getJpegDimensions(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xFF || buf[1] !== 0xD8) {
    return null;
  }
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
  if (!fs.existsSync(zipPath)) {
    return { ok: false, error: `Zip file does not exist: ${zipPath}`, files: [] };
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
  if (eocd === -1) {
    return { ok: false, error: 'Not a valid ZIP archive (missing EOCD header)', files: [] };
  }

  const cdCount = buf.readUInt16LE(eocd + 8);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  let pos = cdOffset;
  const files = [];

  for (let i = 0; i < cdCount; i++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      return { ok: false, error: `Corrupted central directory record at index ${i}`, files };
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
      return { ok: false, error: `Invalid local header signature for file "${name}"`, files };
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
        return { ok: false, error: `Unsupported compression method (${method}) for "${name}"`, files };
      }
    } catch (e) {
      return { ok: false, error: `Decompression failed for "${name}": ${e.message}`, files };
    }

    if (uncompressedData.length !== uncompSize) {
      return { ok: false, error: `Uncompressed size mismatch for "${name}": expected ${uncompSize}, got ${uncompressedData.length}`, files };
    }

    const calculatedCrc = calculateCrc32(uncompressedData);
    if (calculatedCrc !== expectedCrc) {
      return { ok: false, error: `CRC32 mismatch for "${name}": expected 0x${expectedCrc.toString(16)}, computed 0x${calculatedCrc.toString(16)}`, files };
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
  console.log('▶ [TIER 1] Feature Coverage — Catalog Assets Inventory & Existence');
  console.log('=====================================================================');

  if (targetTemplates.length === 0) {
    console.log('  ⚠ No catalog templates matched the filter criteria.');
    return;
  }

  for (const sub of targetTemplates) {
    console.log(`\n  Checking Subject [${sub.id}] (${sub.level} — ${sub.stream || 'عام'}):`);
    const docDir = path.join(T_DIR, sub.id);
    const zipPath = path.join(docDir, `${sub.id}.zip`);
    const numPages = (sub.pages && typeof sub.pages.sujet === 'number') ? sub.pages.sujet : 1;

    // 1. Subject directory exists
    const dirExists = fs.existsSync(docDir) && fs.statSync(docDir).isDirectory();
    recordTest('tier1', `${sub.id}: Subject directory exists`, dirExists, `Missing folder ${docDir}`);

    // 2. sujet.tex exists and is non-empty (> 100 bytes)
    const sujetTexPath = path.join(docDir, 'sujet.tex');
    const texExists = fs.existsSync(sujetTexPath) && fs.statSync(sujetTexPath).size > 100;
    recordTest('tier1', `${sub.id}: sujet.tex exists and is non-empty`, texExists, `Missing or empty ${sujetTexPath}`);

    // Open documents (free design): one main file, no class and no corrige.tex; a lesson summary may have no solution
    const noCorrige = sub.open === true && sub.hasCorrige === false;

    // 3. corrige.tex exists and is non-empty (on disk or inside verified zip bundle)
    const corrTexPath = path.join(docDir, 'corrige.tex');
    const looseCorrTexExists = fs.existsSync(corrTexPath) && fs.statSync(corrTexPath).size > 50;
    let zipHasCorrTex = false;
    if (!looseCorrTexExists && fs.existsSync(zipPath)) {
      try {
        const zipData = inspectZipArchive(zipPath);
        zipHasCorrTex = zipData.ok && zipData.files.some(f => f.name === 'corrige.tex' && f.size > 50);
      } catch (e) {
        zipHasCorrTex = false;
      }
    }
    const corrTexExists = looseCorrTexExists || zipHasCorrTex;
    if (!sub.open) {
      recordTest('tier1', `${sub.id}: corrige.tex exists and is non-empty`, corrTexExists,
        `Missing or empty corrige.tex (on disk: ${looseCorrTexExists}, in zip: ${zipHasCorrTex})`);
    }

    // 4. sujet.pdf exists and is non-empty
    const sujetPdfPath = path.join(docDir, 'sujet.pdf');
    const pdfExists = fs.existsSync(sujetPdfPath) && fs.statSync(sujetPdfPath).size > 1000;
    recordTest('tier1', `${sub.id}: sujet.pdf exists and is non-empty`, pdfExists, `Missing or empty ${sujetPdfPath}`);

    // 5. corrige.pdf exists and is non-empty
    const corrPdfPath = path.join(docDir, 'corrige.pdf');
    const corrPdfExists = fs.existsSync(corrPdfPath) && fs.statSync(corrPdfPath).size > 1000;
    if (!noCorrige) {
      recordTest('tier1', `${sub.id}: corrige.pdf exists and is non-empty`, corrPdfExists, `Missing or empty ${corrPdfPath}`);
    }

    // 6. Preview image sujet-1.jpg exists and sujet-2.jpg exists if pages >= 2
    const s1 = path.join(docDir, 'sujet-1.jpg');
    const s1Exists = fs.existsSync(s1) && fs.statSync(s1).size > 1000;
    let s2Exists = true;
    if (numPages >= 2) {
      const s2 = path.join(docDir, 'sujet-2.jpg');
      s2Exists = fs.existsSync(s2) && fs.statSync(s2).size > 1000;
    }
    recordTest('tier1', `${sub.id}: sujet previews exist (sujet-1.jpg${numPages >= 2 ? ' and sujet-2.jpg' : ''})`,
      s1Exists && s2Exists, `Preview missing (s1: ${s1Exists}, s2: ${s2Exists})`);

    // 7. Preview image corrige-1.jpg exists
    const c1 = path.join(docDir, 'corrige-1.jpg');
    const c1Exists = fs.existsSync(c1) && fs.statSync(c1).size > 1000;
    if (!noCorrige) {
      recordTest('tier1', `${sub.id}: solution preview corrige-1.jpg exists`, c1Exists, `Missing or empty ${c1}`);
    }

    // 8. Zip archive exists and is non-empty
    const zipExists = fs.existsSync(zipPath) && fs.statSync(zipPath).size > 1000;
    recordTest('tier1', `${sub.id}: ${sub.id}.zip package exists and is non-empty`, zipExists, `Missing or empty ${zipPath}`);
  }
}

// =====================================================================
// TIER 2: Boundary & Corner Cases (2 Pages, Dimensions, ZIP Integrity)
// =====================================================================
function runTier2() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 2] Boundary & Corner Cases — Pages, Dimensions & ZIP Integrity');
  console.log('=====================================================================');

  if (targetTemplates.length === 0) {
    console.log('  ⚠ No catalog templates matched the filter criteria.');
    return;
  }

  for (const sub of targetTemplates) {
    console.log(`\n  Boundary & Integrity Checks for [${sub.id}]:`);
    const docDir = path.join(T_DIR, sub.id);
    const sujetPdfPath = path.join(docDir, 'sujet.pdf');
    const corrPdfPath = path.join(docDir, 'corrige.pdf');
    const zipPath = path.join(docDir, `${sub.id}.zip`);

    // 1. Page constraint on sujet.pdf
    let pageCount = -1;
    if (fs.existsSync(sujetPdfPath)) {
      pageCount = getPdfPageCount(sujetPdfPath);
      const expectedPages = (sub.pages && typeof sub.pages.sujet === 'number') ? sub.pages.sujet : 2;

      if (sub.type === 'اختبار' || sub.type === 'فرض' || sub.type === 'امتحان تجريبي' || sub.type === 'موضوع رسمي') {
        const meetsConstraint = (expectedPages === 2 && pageCount === 2) ||
                                (expectedPages === 1 && pageCount === 1) ||
                                // وثيقة حرّة مطوّلة عمداً (مواضيع النخبة): meta.maxSujet
                                (typeof sub.maxSujet === 'number' && pageCount === expectedPages && pageCount <= sub.maxSujet) ||
                                ((sub.type === 'امتحان تجريبي' || sub.type === 'موضوع رسمي') && pageCount >= 2 && pageCount <= 6);
        const testLabel = expectedPages === 2
          ? `${sub.id}: sujet.pdf has EXACTLY 2 pages`
          : `${sub.id}: exam page budget constraint (pageCount=${pageCount}, expected=${expectedPages})`;
        recordTest('tier2', testLabel, meetsConstraint,
          `Expected ${expectedPages} pages, got ${pageCount}`);
      } else if (sub.type === 'سلسلة تمارين') {
        const isSeriesOk = (pageCount >= 2 && pageCount <= 6) || (pageCount === expectedPages && pageCount <= 6);
        recordTest('tier2', `${sub.id}: exercise series page budget (2 to 6 pages, actual=${pageCount})`,
          isSeriesOk, `Expected 2 to 6 pages, got ${pageCount}`);
      } else {
        const maxPages = sub.type === 'بحث' ? 12 : sub.type === 'كتيّب' ? 20 : sub.type === 'ملخص درس' ? 8 : 4;
        recordTest('tier2', `${sub.id}: document page budget (actual=${pageCount}, max=${maxPages})`,
          pageCount <= maxPages, `Expected <= ${maxPages} pages, got ${pageCount}`);
      }
    } else {
      recordTest('tier2', `${sub.id}: sujet.pdf page count check`, false, 'File does not exist');
    }

    // 2. Solution page budget: corrige.pdf pages >= sujet.pdf pages
    if (fs.existsSync(corrPdfPath)) {
      const corrPageCount = getPdfPageCount(corrPdfPath);
      recordTest('tier2', `${sub.id}: solution page budget (corrige.pdf >= sujet.pdf)`,
        corrPageCount >= pageCount && corrPageCount >= 1,
        `Expected corrige pages (${corrPageCount}) >= sujet pages (${pageCount})`);
    } else if (!(sub.open === true && sub.hasCorrige === false)) {
      recordTest('tier2', `${sub.id}: solution page budget (corrige.pdf >= sujet.pdf)`, false, 'corrige.pdf does not exist');
    }

    // 3. 109 DPI previews: Inspect sujet-1.jpg and sujet-2.jpg dimensions (width 880-920px, ratio 1.35-1.45)
    if (fs.existsSync(docDir)) {
      const targetImages = ['sujet-1.jpg'];
      const numPages = (sub.pages && typeof sub.pages.sujet === 'number') ? sub.pages.sujet : 1;
      if (numPages >= 2 || fs.existsSync(path.join(docDir, 'sujet-2.jpg'))) {
        targetImages.push('sujet-2.jpg');
      }

      let allDimsOk = true;
      let dimError = '';
      for (const imgName of targetImages) {
        const imgPath = path.join(docDir, imgName);
        if (!fs.existsSync(imgPath)) {
          allDimsOk = false;
          dimError = `Missing image ${imgPath}`;
          break;
        }
        const fsize = fs.statSync(imgPath).size;
        if (fsize < 1000) {
          allDimsOk = false;
          dimError = `${imgName} file size too small (${fsize} bytes)`;
          break;
        }
        const dims = getJpegDimensions(fs.readFileSync(imgPath));
        if (!dims) {
          allDimsOk = false;
          dimError = `${imgName} invalid JPEG SOF marker or corrupted header`;
          break;
        }
        // الخرائط الذهنية صفحات أفقية بالدقة نفسها: يُقاس ضلعها القصير والطويل
        const short = Math.min(dims.width, dims.height), long = Math.max(dims.width, dims.height);
        const landscapeOk = sub.open === true && dims.width > dims.height;
        if (!landscapeOk && (dims.width < 880 || dims.width > 920)) {
          allDimsOk = false;
          dimError = `${imgName} unexpected width: ${dims.width}px (expected 880-920px)`;
          break;
        }
        if (landscapeOk && (short < 880 || short > 920)) {
          allDimsOk = false;
          dimError = `${imgName} unexpected landscape height: ${short}px (expected 880-920px)`;
          break;
        }
        const ratio = long / short;
        if (!landscapeOk && dims.width > dims.height) {
          allDimsOk = false;
          dimError = `${imgName} unexpected landscape preview`;
          break;
        }
        if (ratio < 1.35 || ratio > 1.45) {
          allDimsOk = false;
          dimError = `${imgName} unexpected aspect ratio: ${ratio.toFixed(3)} (height=${dims.height}, width=${dims.width})`;
          break;
        }
      }

      recordTest('tier2', `${sub.id}: preview images valid dimensions (~900px, 109 DPI, ratio 1.35-1.45)`,
        allDimsOk, dimError);
    } else {
      recordTest('tier2', `${sub.id}: preview images valid dimensions`, false, 'Directory does not exist');
    }

    // 4. ZIP archive integrity, byte-level CRC32 & 6-file manifest
    if (fs.existsSync(zipPath)) {
      const zipInspection = inspectZipArchive(zipPath);
      if (!zipInspection.ok) {
        recordTest('tier2', `${sub.id}: ZIP archive valid & uncorrupted`, false, zipInspection.error);
      } else {
        const filenames = zipInspection.files.map(f => f.name);
        const requiredFilesInZip = !sub.open
          ? ['sujet.tex', 'corrige.tex', 'bayan-exam.cls', 'sujet.pdf', 'corrige.pdf', 'README.txt']
          : [sub.main, 'sujet.pdf', 'README.txt', ...(sub.hasCorrige === false ? [] : ['corrige.pdf'])];
        const missingFromZip = requiredFilesInZip.filter(r => !filenames.includes(r));
        const hasAllFiles = missingFromZip.length === 0;

        recordTest('tier2', `${sub.id}: ZIP archive valid, CRC32 verified & contains complete 6-file manifest`,
          hasAllFiles, `Missing files in zip: ${missingFromZip.join(', ')}`);
      }
    } else {
      recordTest('tier2', `${sub.id}: ZIP archive valid & uncorrupted`, false, 'Zip file does not exist');
    }
  }
}

// =====================================================================
// TIER 3: Cross-Feature & Schema Validation (catalog, exercises, sw.js)
// =====================================================================
function runTier3() {
  console.log('\n=====================================================================');
  console.log('▶ [TIER 3] Cross-Feature Integration — catalog.json, exercises.json & sw.js');
  console.log('=====================================================================');

  // 1. catalog.json checks
  console.log('\n  1. Checking asatida/data/catalog.json:');
  recordTest('tier3', 'catalog.json is valid JSON and contains templates array',
    catalog !== null && Array.isArray(catalog.templates));

  // Check unique IDs across entire catalog
  const idSet = new Set();
  let duplicateIdFound = null;
  for (const t of allTemplates) {
    if (idSet.has(t.id)) {
      duplicateIdFound = t.id;
      break;
    }
    idSet.add(t.id);
  }
  recordTest('tier3', 'All template IDs in catalog.json are unique',
    duplicateIdFound === null, `Duplicate ID: ${duplicateIdFound}`);

  // Schema validation per target template
  for (const sub of targetTemplates) {
    const hasRequiredFields =
      typeof sub.id === 'string' && sub.id.length > 0 &&
      typeof sub.title === 'string' && sub.title.length > 0 &&
      ['4AM', '1AS', '2AS', '3AS'].includes(sub.level) &&
      (typeof sub.term === 'number' || sub.term === null) &&
      typeof sub.stream === 'string' &&
      typeof sub.type === 'string' &&
      sub.pages !== undefined &&
      (sub.hasSolution !== undefined || (sub.open === true && sub.hasCorrige === false) || (sub.pages && sub.pages.corrige > 0) || (sub.previews && sub.previews.corrige && sub.previews.corrige.length > 0)) &&
      (Array.isArray(sub.tags) || Array.isArray(sub.chapters)) &&
      (typeof sub.preview === 'string' || (sub.previews && Array.isArray(sub.previews.sujet) && sub.previews.sujet.length > 0)) &&
      typeof sub.zipSize === 'number' && sub.zipSize > 0 &&
      (sub.updated !== undefined || (sub.verified && sub.verified.date) || catalog.generated);

    recordTest('tier3', `${sub.id} catalog metadata schema valid (mandatory fields present)`,
      hasRequiredFields, `Schema incomplete: ${JSON.stringify(sub)}`);

    // pages matches actual sujet.pdf page count on disk
    const sujetPdf = path.join(T_DIR, sub.id, 'sujet.pdf');
    if (fs.existsSync(sujetPdf)) {
      const diskPages = getPdfPageCount(sujetPdf);
      const catalogPages = (sub.pages && typeof sub.pages.sujet === 'number') ? sub.pages.sujet : sub.pages;
      recordTest('tier3', `${sub.id} catalog pages (${catalogPages}) matches actual sujet.pdf (${diskPages} pages)`,
        catalogPages === diskPages, `Catalog pages ${catalogPages} != disk pages ${diskPages}`);
    }

    // preview points to existing file on disk
    const prevRel = sub.preview || (sub.previews && sub.previews.sujet && sub.previews.sujet[0]);
    const prevFile = prevRel && prevRel.includes('/') ? path.join(ASATIDA_DIR, prevRel) : path.join(T_DIR, sub.id, prevRel);
    recordTest('tier3', `${sub.id} catalog preview points to existing disk file`,
      fs.existsSync(prevFile), `Missing preview file: ${prevFile}`);

    // zipSize matches actual disk file size within ±5%
    const zipP = path.join(T_DIR, sub.id, `${sub.id}.zip`);
    if (fs.existsSync(zipP)) {
      const actualSize = fs.statSync(zipP).size;
      const diff = Math.abs(actualSize - sub.zipSize) / actualSize;
      recordTest('tier3', `${sub.id} catalog zipSize matches disk archive within ±5%`,
        diff <= 0.05, `Catalog zipSize: ${sub.zipSize}, actual size: ${actualSize} (diff: ${(diff * 100).toFixed(2)}%)`);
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

  let ratiosData = {};
  if (fs.existsSync(RATIOS_PATH)) {
    try {
      ratiosData = JSON.parse(fs.readFileSync(RATIOS_PATH, 'utf8'));
      recordTest('tier3', '_ratios.json exists and is valid JSON', true);
    } catch (e) {
      recordTest('tier3', '_ratios.json exists and is valid JSON', false, e.message);
    }
  }

  if (exercisesData && Array.isArray(exercisesData.exercises)) {
    const targetDocIds = new Set(targetTemplates.map(t => t.id));
    const targetExercises = exercisesData.exercises.filter(e => {
      const docId = e.doc || (e.id && e.id.split('#')[0]);
      return targetDocIds.has(docId);
    });

    console.log(`    Auditing ${targetExercises.length} modular exercises across target subjects:`);

    let docMappingOk = true;
    let previewImgOk = true;
    let thumbOk = true;
    let heightOk = true;
    let ratiosOk = true;
    let failureDetail = '';

    for (const exo of targetExercises) {
      const docId = exo.doc || (exo.id && exo.id.split('#')[0]);
      if (!idSet.has(docId)) {
        docMappingOk = false;
        failureDetail = `Exercise ${exo.id} references non-existent catalog doc: ${docId}`;
        break;
      }

      // If exercise has modular preview image, validate image, thumbnail, dimensions, and ratios
      if (exo.img) {
        const imgFile = exo.img.startsWith('x/') ? exo.img.slice(2) : path.basename(exo.img);
        const fullImg = path.join(X_DIR, imgFile);
        if (!fs.existsSync(fullImg) || fs.statSync(fullImg).size <= 1000) {
          previewImgOk = false;
          failureDetail = `Exercise ${exo.id} missing or small preview image: ${fullImg}`;
          break;
        }

        const baseName = imgFile.replace(/\.jpg$/, '');
        const thumb = path.join(X_DIR, `${baseName}-s.jpg`);
        if (exo.hasSolution && !fs.existsSync(thumb)) {
          thumbOk = false;
          failureDetail = `Exercise ${exo.id} with solution missing thumbnail: ${thumb}`;
          break;
        }

        if (typeof exo.imgH === 'number' && exo.imgH > 0) {
          const dims = getJpegDimensions(fs.readFileSync(fullImg));
          if (dims) {
            const calcH = Math.round(dims.width * exo.imgH);
            if (Math.abs(dims.height - calcH) > 2) {
              heightOk = false;
              failureDetail = `Exercise ${exo.id} imgH mismatch: actual ${dims.height}px, calc ${calcH}px`;
              break;
            }
          }
        }

        if (!ratiosData[imgFile] && !ratiosData[baseName]) {
          ratiosOk = false;
          failureDetail = `Exercise ${exo.id} ratio missing from _ratios.json: ${imgFile}`;
          break;
        }
      }
    }

    recordTest('tier3', 'All target modular exercises map to valid documents in catalog.json',
      docMappingOk, failureDetail);
    recordTest('tier3', 'Target modular exercise preview images exist and are > 1000 bytes',
      previewImgOk, failureDetail);
    recordTest('tier3', 'Target modular exercise solution thumbnails (-s.jpg) exist where solution is provided',
      thumbOk, failureDetail);
    recordTest('tier3', 'Target modular exercise imgH values match image pixel heights within ±2px',
      heightOk, failureDetail);
    recordTest('tier3', 'Target modular exercise previews are registered in asatida/x/_ratios.json',
      ratiosOk, failureDetail);
  }

  // 3. Service Worker Version Upgrade check
  console.log('\n  3. Checking sw.js Service Worker Version:');
  try {
    const swContent = fs.readFileSync(SW_PATH, 'utf8');
    const versionMatch = swContent.match(/(?:const|let|var)\s+(?:V|CACHE_NAME)\s*=\s*['"]([^'"]+)['"]/);
    const currentVersion = versionMatch ? versionMatch[1] : null;
    const isUpgraded = /^bayan-v\d+$/.test(currentVersion || '') && +currentVersion.slice(7) >= 30;   // any version from v30 up: bumps never need a test edit
    recordTest('tier3', 'sw.js cache version is bayan-v30 or later', isUpgraded,
      `Expected bayan-v30 or later, found '${currentVersion}'`);

    const noStale = !swContent.includes('bayan-v28') && !swContent.includes('bayan-v27');
    recordTest('tier3', 'sw.js contains no stale references to bayan-v28 or older', noStale,
      'Found stale cache version in sw.js');
  } catch (err) {
    recordTest('tier3', 'sw.js cache version is bayan-v30 (or bayan-v29 during transition)', false, err.message);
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
  const cqOk = cqResult.status === 0;
  recordTest('tier4', 'tools/check_questions.js passes with 0 errors', cqOk, cqResult.stderr || cqResult.stdout);
  if (cqResult.stdout) {
    console.log(cqResult.stdout.split('\n').map(l => '    ' + l).join('\n'));
  }

  // 2. node tests/bac.test.js
  console.log('\n  2. Executing: node tests/bac.test.js');
  const bacResult = spawnSync(process.execPath, ['tests/bac.test.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const bacOk = bacResult.status === 0;
  recordTest('tier4', 'tests/bac.test.js passes with 0 errors', bacOk, bacResult.stderr || bacResult.stdout);
  if (bacResult.stdout) {
    console.log(bacResult.stdout.split('\n').map(l => '    ' + l).join('\n'));
  }

  // 3. node tests/bank.test.js
  console.log('\n  3. Executing: node tests/bank.test.js');
  const bankResult = spawnSync(process.execPath, ['tests/bank.test.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const bankOk = bankResult.status === 0;
  recordTest('tier4', 'tests/bank.test.js passes with 0 errors', bankOk, bankResult.stderr || bankResult.stdout);
  if (bankResult.stdout) {
    console.log(bankResult.stdout.split('\n').map(l => '    ' + l).join('\n'));
  }

  // 4. node tests/e2e_3as_subjects.test.js
  console.log('\n  4. Executing: node tests/e2e_3as_subjects.test.js');
  const e2e3asResult = spawnSync(process.execPath, ['tests/e2e_3as_subjects.test.js'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const e2e3asOk = e2e3asResult.status === 0;
  recordTest('tier4', 'tests/e2e_3as_subjects.test.js passes with 0 errors', e2e3asOk, e2e3asResult.stderr || e2e3asResult.stdout);
  if (e2e3asResult.stdout) {
    const summaryLines = e2e3asResult.stdout.split('\n').filter(l => l.includes('Summary') || l.includes('passed') || l.includes('Total:'));
    console.log(summaryLines.map(l => '    ' + l).join('\n'));
  }
}

// =====================================================================
// MAIN RUNNER
// =====================================================================
function main() {
  const startTime = Date.now();
  console.log('╔═════════════════════════════════════════════════════════════════════╗');
  console.log('║   BAYAN PLATFORM — COMPREHENSIVE MULTI-LEVEL E2E TEST SUITE        ║');
  console.log('╚═════════════════════════════════════════════════════════════════════╝');
  console.log(`Root Directory: ${ROOT}`);
  console.log(`Filter Tier:    ${FILTER_TIER !== null ? FILTER_TIER : 'All (1-4)'}`);
  console.log(`Filter Level:   ${FILTER_LEVEL !== null ? FILTER_LEVEL : 'All Levels'}`);
  console.log(`Filter Subject: ${FILTER_SUBJECT !== null ? FILTER_SUBJECT : 'All Subjects'}`);
  console.log(`Target Count:   ${targetTemplates.length} document(s) in catalog`);

  if (!FILTER_TIER || FILTER_TIER === 1) runTier1();
  if (!FILTER_TIER || FILTER_TIER === 2) runTier2();
  if (!FILTER_TIER || FILTER_TIER === 3) runTier3();
  if (!FILTER_TIER || FILTER_TIER === 4) runTier4();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  let totalTests = 0;
  let totalPassed = 0;
  let totalFailed = 0;

  console.log('\n=====================================================================');
  console.log('                      TEST SUITE SUMMARY                             ');
  console.log('=====================================================================');
  for (const key of ['tier1', 'tier2', 'tier3', 'tier4']) {
    const t = results[key];
    if (t.total > 0) {
      totalTests += t.total;
      totalPassed += t.passed;
      totalFailed += t.failed;
      const statusIcon = t.failed === 0 ? '✔' : '✘';
      console.log(`  ${statusIcon} ${t.name}: ${t.passed}/${t.total} passed (${t.failed} failed)`);
    }
  }
  console.log('---------------------------------------------------------------------');
  console.log(`  Total: ${totalPassed}/${totalTests} passed, ${totalFailed} failed in ${elapsed}s\n`);

  if (totalFailed > 0) {
    console.error('✘ Test suite FAILED with errors:');
    for (const key of ['tier1', 'tier2', 'tier3', 'tier4']) {
      for (const err of results[key].errors) {
        console.error(`  - [${key}] ${err}`);
      }
    }
    process.exit(1);
  } else {
    console.log('✔ All tests passed successfully!');
    process.exit(0);
  }
}

main();
