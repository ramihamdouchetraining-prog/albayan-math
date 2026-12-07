/* محبرة البيان — مولّد LaTeX من نموذج الوثيقة (يعمل في المتصفح وفي Node للاختبار).
   الوثيقة: { head:{etab,ens,niveau,duree,titre,year}, exos:[{title,points,blocks:[{t,text}]}] }
   أنواع الكتل: p فقرة · q سؤال (1) · h فرع (أ) · m معادلة مستقلة · tab جدول بسيط (سطر لكل صف، الخلايا بـ |) · s سطر حل */
(function (root) {
  'use strict';
  const exporter = () => (typeof module !== 'undefined' && module.exports ? require('./board/export.js') : root.MihbaraExport);
  // الشكل يُكتب بـ TikZ الخام: الصنف يحمّل tikz، ولا تُضاف حزم بعد bidi
  const lib = () => (typeof module !== 'undefined' && module.exports ? require('./figures/lib.js') : root.MihbaraFig);
  const wrap = (code) => ['\\begin{center}', '\\begin{LTR}', '\\begin{bxfit}', code.trim(), '\\end{bxfit}', '\\end{LTR}', '\\end{center}'].join('\n');
  const figure = (d) => {
    if (d && d.tpl) { try { return lib().valid(d) ? wrap(lib().tikz(d)) : ''; } catch (e) { return '% شكل ببيانات غير صالحة'; } }
    return d && d.objects && d.objects.length ? wrap(exporter().tikz(d)) : '';
  };
  const MATH = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const escText = (s) => s.replace(/\\/g, '').replace(/[{}%#&_^~]/g, (c) => (c === '~' || c === '^' ? '' : '\\' + c));
  const texSafe = (s) => String(s || '').replace(/[{}\\%#&$^_~]/g, '');

  // نص حر فيه صيغ $…$ أو $$…$$ → LaTeX آمن (خارج الصيغ تُهرَّب الرموز الخاصة)
  function inline(text) {
    let out = '', last = 0, m;
    MATH.lastIndex = 0;
    while ((m = MATH.exec(text))) {
      out += escText(text.slice(last, m.index));
      out += m[1] != null ? '\\[' + m[1].trim() + '\\]' : '$' + m[2].trim() + '$';
      last = m.index + m[0].length;
    }
    return out + escText(text.slice(last));
  }

  function table(text) {
    const rows = text.split('\n').map((r) => r.trim()).filter(Boolean).map((r) => r.split('|').map((c) => inline(c.trim())));
    if (!rows.length) return '';
    const n = Math.max(...rows.map((r) => r.length));
    return ['\\begin{center}', '\\begin{tabular}{|' + 'c|'.repeat(n) + '}', '\\hline',
      ...rows.map((r) => r.concat(Array(n - r.length).fill('')).join(' & ') + ' \\\\ \\hline'), '\\end{tabular}', '\\end{center}'].join('\n');
  }

  /* نقاط السؤال \pts{1.5}، والكتلة الخام (من بنك البيان) بعد حذف الأوامر الخطرة */
  const ptsNum = (b) => { const n = parseFloat(String((b && b.pts) || '').replace(',', '.')); return Number.isFinite(n) && n > 0 && n <= 40 ? Math.round(n * 100) / 100 : 0; };
  const pts = (b) => (ptsNum(b) ? ' \\pts{' + ptsNum(b) + '}' : '');
  const DANGER = /\\(input|include|write|openout|openin|read|immediate|catcode|csname|usepackage|special|newwrite|newread|ShellEscape|directlua|outputstream)(?![a-zA-Z])/g;
  const raw = (t) => String(t || '').replace(DANGER, '').trim();
  /* نقاط التمرين: المكتوبة، وإلا مجموع نقاط أسئلته */
  function exoPoints(x) {
    const own = String(x.points || '').replace(',', '.').replace(/[^0-9.]/g, '');
    if (own) return own;
    const s = (x.blocks || []).reduce((a, b) => a + (b.t === 'q' || b.t === 'h' ? ptsNum(b) : 0), 0);
    return s ? String(Math.round(s * 100) / 100) : '';
  }

  function exoBody(blocks) {
    const L = []; let lvl = 0;          // 0 لا قائمة، 1 questions، 2 harfs داخلها
    const close = (to) => { while (lvl > to) { L.push(lvl === 2 ? '\\end{harfs}' : '\\end{questions}'); lvl--; } };
    const sol = [];
    blocks.forEach((b) => {
      const txt = String(b.text || '');
      if (b.t === 'fig') { const g = figure(b.fig); if (g) L.push(g); return; }
      if (b.t === 'br') { close(0); L.push('\\newpage'); return; }
      if (b.t === 'x') { close(0); if (txt.trim()) L.push(raw(txt)); return; }
      if (!txt.trim() && b.t !== 'q' && b.t !== 'h') return;
      if (b.t === 'n') { L.push(txt.trim().split('\n').map((l) => '% تلميح: ' + l).join('\n')); return; }
      if (b.t === 's') { sol.push(b); return; }
      if (b.t === 'q') { close(1); if (lvl === 0) { L.push('\\begin{questions}'); lvl = 1; } L.push('\\item ' + inline(txt) + pts(b)); return; }
      if (b.t === 'h') {
        if (lvl === 0) { L.push('\\begin{questions}'); lvl = 1; L.push('\\item'); }
        if (lvl === 1) { L.push('\\begin{harfs}'); lvl = 2; }
        L.push('\\item ' + inline(txt) + pts(b)); return;
      }
      if (b.t === 'm') { if (lvl === 0) L.push('\\[' + txt.trim() + '\\]'); else L.push('\\[' + txt.trim() + '\\]'); return; }
      if (b.t === 'tab') { L.push(table(txt)); return; }
      close(0); L.push(inline(txt), '');
    });
    close(0);
    if (sol.length) {
      L.push('\\begin{solution}');
      sol.forEach((b) => L.push(b.raw ? raw(b.text) : b.math ? '\\[' + String(b.text).trim() + '\\]' : inline(String(b.text || '')), ''));
      L.push('\\end{solution}');
    }
    return L.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function sujet(doc) {
    const h = doc.head || {};
    const L = [
      '% ' + '='.repeat(66), '%  مُحرَّر في محبرة البيان — منصة البيان', '%  صرّف بـ XeLaTeX. لإظهار الحلول: صرّف الملف corrige.tex', '% ' + '='.repeat(66),
      '\\documentclass[murakkab]{bayan-exam}', '',
      `\\etablissement{${texSafe(h.etab) || '...................................'}}`,
      `\\enseignant{${texSafe(h.ens) || '.............................'}}`,
      `\\anneescolaire{${texSafe(h.year) || '2026/2027'}}`, `\\niveau{${texSafe(h.niveau) || '...'}}`,
      `\\duree{${texSafe(h.duree) || 'ساعة واحدة'}}`, `\\titre{${texSafe(h.titre) || 'فرض'}}`, '',
      '\\begin{document}', '\\entete', '',
    ];
    (doc.exos || []).forEach((x, i) => {
      const ptsX = exoPoints(x);
      const ttl = String(x.title || '').replace(/[\[\]%{}\\$&#_^~]/g, '').trim();
      L.push(`% ---- التمرين ${i + 1}`, `\\begin{exercice}[${ptsX}]${ttl ? `[${ttl}]` : ''}`, exoBody(x.blocks || []), '\\end{exercice}', '');
    });
    L.push('\\finsujet', '\\end{document}', '');
    return L.join('\n');
  }

  const CORRIGE = '% التصحيح: يصرّف الموضوع نفسه مع إظهار الحلول\n% في Overleaf: Menu > Main document > corrige.tex\n\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n';
  const README = 'موضوع محرَّر في محبرة البيان\n\nsujet.tex  : الموضوع\ncorrige.tex: التصحيح (الحلول)\nbayan-exam.cls: الصنف الموحّد\n\nالمحرّك: XeLaTeX (إلزامي). في Overleaf: Menu > Compiler > XeLaTeX\n';

  const api = { inline, sujet, exoBody, table, CORRIGE, README, texSafe, exoPoints, ptsNum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraTex = api;
})(typeof window !== 'undefined' ? window : globalThis);
