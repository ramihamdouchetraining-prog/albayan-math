# المساهمة · Contributing

<div dir="rtl">

كل إضافة نافعة مرحَّب بها، صغيرة كانت أو كبيرة. اختر المسار الذي يناسبك.

## المسار العلمي والبيداغوجي (دون أي خبرة برمجية)

أبسط طريقة، واحدة من ثلاث:

1. **من المنصة:** [صفحة الاتصال](https://albayan-math.vercel.app/contact.html) للإبلاغ عن خطأ أو اقتراح، دون حساب.
2. **لمشاركة موضوع:** [صفحة المساهمة](https://albayan-math.vercel.app/asatida-musahama.html). يُنشر باسمك بعد المراجعة، وبالرخصة التي تختارها.
3. **من GitHub:** افتح Issue بنموذج «مراجعة محتوى رياضي» أو «فكرة». اكتب بالعربية أو الفرنسية أو الإنجليزية، وتكفي صورة واضحة للسطر المقصود.

لا تشارك إلا ما هو من عملك أو لك حق نشره، ولا تضع بيانات تلاميذ.

## المسار التقني (Pull Requests)

</div>

*Technical track*

1. Fork the repository and create a branch: `git checkout -b fix/short-description`.
2. Run the app locally (see [README](README.md#run-locally)); the committed configuration contacts no database.
3. Keep it simple: vanilla JavaScript, no new dependencies or build steps without prior discussion.
4. Run the relevant tests from `Rami_Hamdouche_1AS_Term1/bayan-platform/`, for example `node tests/bank.test.js`.
5. If you change cached JS or CSS, increase the version number in `sw.js`.
6. Open a Pull Request explaining what changed and how you checked it.

### Content in code

- LaTeX sources live in `bayan-exams/templates/<id>/` (`sujet.tex`, `meta.json`) and are the source of truth.
- `asatida/data/*.json` is **regenerated** by `bayan-exams/tools/build.py`; do not edit it by hand. Persistent changes belong in the LaTeX sources or in the idempotent scripts under `tools/remediation/` and `tools/enrichment/`.
- The exercise format and class rules are described in [`bayan-exams/README.md`](bayan-exams/README.md).
- No `\write18`, `\input` or `\includegraphics` inside exercise bodies; draw figures with TikZ, pgfplots or tkz-tab.

### Privacy and licensing

- No advertising, no third-party tracking, no collection of student identifiers.
- By contributing you agree that your code is licensed under AGPL-3.0 and your educational content under CC BY-NC-SA 4.0 (see [CONTENT-LICENSE.md](CONTENT-LICENSE.md)).
- Never commit secrets (`.env*`, service keys, tokens).
