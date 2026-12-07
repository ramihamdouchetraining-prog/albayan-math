# شخصيات رحلة البكالوريا

زيد وريم (تلميذان في الثانوي) والأستاذ إدريس، بأسلوب المانهوا. تستعملها `rihla.html` عبر `js/journey/cast.js`.

## المصدر
وُلّدت في 2026-11-28 على Hugging Face بحساب صاحب المنصة، في Space
`black-forest-labs/FLUX.1-Krea-dev` (نموذج FLUX.1 Krea [dev]).
الإعدادات: البذرة 2027 ثابتة، 768×1152، guidance 4.5، 22 خطوة.

**الترخيص:** النموذج تحت رخصة FLUX.1 [dev] غير التجارية. تنص الرخصة على أن الشركة لا تدّعي ملكية
المخرجات، وأنها قابلة للاستعمال. المنصة مجانية. راجع نص الرخصة قبل أي استعمال تجاري لهذه الصور، مثل الكتاب المطبوع.

## الوصف المستعمل
الأسلوب (مشترك):
> Masterpiece, high-quality Korean manhwa webtoon illustration, beautiful detailed anime face, expressive detailed eyes with light reflections, crisp clean lineart, soft cel shading with subtle gradients, gentle rim light, detailed fabric folds, realistic teenage proportions (not chibi). Single character, full body from the top of the head to the feet, the character fills the whole height of the image, centered, standing, plain flat light grey background, no text, no letters, no other people.

- **زيد:**
  > A handsome 17-year-old Muslim high-school boy, slim, neat short black hair under a white kufi cap, a young untrimmed light beard on the jaw and chin, kind warm brown eyes, long white thobe that ends above the ankles, dark navy backpack, holding a math book.
- **ريم:**
  > A beautiful 17-year-old Muslim high-school girl, very modest: a long loose black khimar covering her hair, neck, chest and arms down to the waist, a long loose dark navy jilbab down to the feet, only her face and hands visible, gentle kind eyes, round thin glasses, holding a math book against her chest.
- **إدريس** (بنسب البالغين):
  > A dignified Muslim mathematics teacher in his forties, full long dark beard with a few grey hairs, neatly trimmed moustache, rectangular glasses, white kufi cap, long white thobe ending above the ankles, a dark grey sleeveless vest over the thobe, holding a book in one hand and a piece of chalk in the other.

التعابير المضافة إلى الوصف:
- **الهادئة (idle):** Calm gentle smile, relaxed pose.
- **الفرحة (happy):** Big joyful open smile, eyes closed happily, the other hand raised waving cheerfully. ولإدريس: thumbs up.

- **التفكير (think)** (2026-11-29): Thoughtful puzzled expression, index finger touching the chin, eyes looking up to the side, head slightly tilted.
  - لإدريس: stroking his beard.
  - لريم: البذرة 4242 مع **قاعدة الستر** أدناه.

**قاعدة الستر لريم (إلزامية في كل وصف لها):**
> in full Islamic hijab: a fitted black underscarf covering her whole forehead down to the eyebrows and all of her hair, under a long loose black khimar that frames her face and covers her neck, chest and arms; not a single strand of hair visible

رفض صاحب المنصة أي صورة يظهر فيها شيء من شعرها. رُفضت محاولتان أظهرتا خصلات، ولم تُستعمل.

## المشاهد العريضة (1152×768، تُصغَّر إلى 960×640)
- `scene-board.webp`: الأستاذ إدريس يشير بالطبشور إلى سبورة عليها منحنيات وتكامل. يفتتح «تمرين البكالوريا».
- `scene-book.webp`: ريم في مكتبة تفتح كتاب رياضيات تتطاير منه رموز مضيئة، بقاعدة الستر أعلاه. يفتتح «كنز الكتاب».

مشهد التاج لم يُولَّد لنفاد الحصة، فيُرسم التاج SVG فوق رأس زيد في `cast.js` (`prop: 'crown'`).

## القصّ
```
python tools/journey/cutout_cast.py <مجلد الصور الخام>
```
- يزيل الخلفية الرمادية بالملء من الحواف، ويُبقي الجسم المتصل الأكبر.
- يكتب `<who>-<mood>.webp` بارتفاع 640 و`<who>-<mood>-bust.webp` بمقاس 256×280.
- **الصور الخام:** ليست في المستودع، ويمكن إعادة توليدها بالوصف والبذرة أعلاه.
