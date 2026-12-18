# Catalog navigation

«Дедушкины поручения» belongs directly to `primary`. Its nine blocks practice farm vocabulary, voices, tracks, instructions, prepositions, and story order. The source names no grade; grades 1–4 are provisional. Controlled topics are `routine`, `body-parts`, and `place-prepositions`; formats are `choice` and `sequence`.

Home shows these sections in order: **Развитие речи → Литературная мастерская → ЕНТ → Синтаксис → Грамотность чтения → Тесты → Начальный уровень → Средний уровень**. Search and filters are not shown. Tapping a card opens that section; a separate link returns to all sections. Games return to their section; the RusLang logo returns home.

## Sections and assignment

Every `src/games/registry.js` entry has exactly one `category`. Section definitions live in `src/catalog/categories.js`. Only `ready` games appear; counters use the same set. Games are not duplicated across sections.

| Section | ID | Trainers |
| --- | --- | --- |
| Развитие речи | speech | Типы текста: осень; Типы речи и художественные средства; Снимок, который не сделали |
| Литературная мастерская | literary-workshop | Литературная лестница |
| ЕНТ | ent | История Казахстана; Русский язык · ЕНТ для казахских школ; Русская литература · ЕНТ для казахских школ; Глаголы; Имя числительное; Местоимения; Гласные в корне слова; Рифма и рифмовка; Стихотворные размеры; Причастия и деепричастия; Литература: подготовка к ЕНТ; Средства выразительности; НЕ с разными частями речи; Н и НН в частях речи; Односоставные предложения; ССП, СПП и придаточные; Сложные предложения; Союз или союзное слово; Союзы и запятые: шесть тренировок; Как подчиняются придаточные; БСП: смысл подсказывает знак; Виды связи в словосочетании |
| Синтаксис | syntax | Синтаксис: от простого к сложному |
| Грамотность чтения | reading-literacy | Грамотность чтения · ЕНТ |
| Тесты | tests | Русский язык · 45 вопросов; Русский язык · 40 вопросов; Русский язык · вариант 3 |
| Начальный уровень | primary | Найди пару! «Моё тело»; Кто быстрее? — гонка знаний; Али и Сая в парке аттракционов; Тренажёр «В магазине»; Цветная мастерская; Испеки яблочный пирог!; Моя семья дома; Перепутанный дом Али; Обставь мою комнату; Моя комната; Круглый год: 12 месяцев; Собери неделю; Распорядок дня; Поймай число; Среда Али: покупки и рассказ |
| Средний уровень | middle-level | Факт или мнение? Проверяем по тексту; Дана и Арман: по городу; Падежи существительных; Причастие и причастный оборот; Причастие и деепричастие; Причастие: от действия к обороту; Падежи в кафе; Предлоги; Синтаксис с Даной и Арманом |

The main learning objective determines placement: text/expressiveness → «Развитие речи»; literature games outside exam preparation → «Литературная мастерская»; ЕНТ language and literature topic practice → «ЕНТ» unless the owner explicitly places a game in «Литературная мастерская»; reading comprehension → «Грамотность чтения»; full multi-topic practice tests → «Тесты»; basic vocabulary/calendar/numbers/everyday situations → «Начальный уровень»; contextual and foundational grammar practice → «Средний уровень». Recommended grade remains separate metadata.

«Тесты» is a standalone section for complete multi-topic test trainers. The two single-choice Russian language variants and the third mixed-format variant are separate from the subject-specific ЕНТ practice cards and offer learning and test modes.

«Средства выразительности» belongs to «ЕНТ» by the owner's explicit October 16, 2026 instruction.

«Литература: подготовка к ЕНТ» belongs to «ЕНТ» by the owner's explicit October 19, 2026 instruction. Controlled topic `literature` covers works, authors, characters, and literary details.

«Причастия и деепричастия» belongs to «ЕНТ» by the owner's explicit October 22, 2026 instruction. It covers form recognition, short forms, Н/НН, participial/adverbial-participial constructions, and grammatical errors. Controlled topics: `orthography`, `syntax`; provisional grades 7–11.

## Cards and transitions

«Бип учится играть! — Я умею» belongs directly to `primary`. It practices ability statements, actions, and body-part functions through choice, sentence assembly, mime, and matching. The Russian/Kazakh glossary is retained. Recommended grades 1–4 are provisional; controlled topics are `body-parts` and `nouns-verbs`.

«Рифма и рифмовка» belongs to `ent`, following the source's literature/ENT framing and the owner's October 23, 2026 publication request. It covers line/stanza terminology, rhyming sounds, letter schemes, rhyme arrangements and masculine/feminine rhyme. Controlled topic: `literature`; format: `choice`; provisional grades 5–11 by content, with no explicit source grade.

«Стихотворные размеры» belongs to `ent`, following the source's literature/ENT framing and the owner's October 23, 2026 publication request. It covers five syllabic-tonic meters, scansion and foot counts. Controlled topic: `literature`; format: `choice`; provisional grades 5–11 by content, with no explicit source grade.

«Перепутанный дом Али» belongs directly to `primary`, by the owner's October 21, 2026 publication request. Its objective is household vocabulary and room choice; optional question playback does not make it a listening lesson. On October 23 the owner added a separate «Обставь дом» block with the same empty house, a furniture palette, dragging, and tap placement. Both blocks preserve state; the furnishing view loads on first opening. Provisional grades 1–4; controlled topic `place-prepositions`, formats `choice` and `placement`.

«Падежи существительных» belongs directly to `middle-level` as a neutral foundational grammar trainer. It covers choosing noun forms, selecting the case-question pair for a highlighted noun in context, identifying the case from a phrase, and recognizing cases from their questions. The controlled topic is `noun-cases`; the provisional grade recommendation is 3–4. It has no listening subsection.

«Склонение существительных» belongs directly to `ent` at the owner's November 16 placement request. Its six blocks cover declension, case, endings, special nouns, and editing. The controlled topic is `noun-cases`; grades 5–6 are provisional because the source gives no grade. Category and grade recommendation remain independent.

«Падежи в кафе» belongs directly to `middle-level` following the owner's October 26, 2026 publication request. It covers noun endings and case identification in a café story, with RU/KZ explanations; the two 20-task blocks preserve state when switching. Controlled topic: `noun-cases`; provisional grade recommendation 3–6. The neutral trainer «Падежи существительных» is listed alongside it in «Среднем уровне».

«Моя семья дома» belongs directly to `primary`. It teaches noun/verb recognition, sentence order, and the one-line/double-line marking convention. The controlled topic is `nouns-verbs`; choice and sentence-order formats; provisional grades 1–4. It has no listening subsection.

«Испеки яблочный пирог!» belongs directly to `primary`. It combines product and quantity selection, recipe ordering, verb agreement, sentence-part identification, prepositions, sentence construction, and a learner's own retelling. Russian content; provisional grades 1–4 by the beginner language material. Controlled topics: `routine`, `nouns-verbs`; formats: `choice`, `sequence`, `writing`. It is not a listening trainer.


«Обставь мою комнату» sits directly in `primary`, continuing «Моя комната». Its main activities are object placement and sentence construction, without required audio, so it has no `listening` subsection. Its controlled format is `placement`.

«Начальный уровень» contains **«Аудирование»** (`listening`) with «Среда Али: покупки и рассказ» and «Моя комната»; other trainers appear directly in the category. The subsection card opens `#/category/primary/listening`. Games return to «Аудирование», which returns to «Начальный уровень». Category counts include games inside subsections.

«Цветная мастерская» belongs directly to `primary`. It teaches six color names and agreement of color adjectives with masculine, feminine, and neuter nouns. Russian content; grades 1–4 were requested by the owner. Controlled topic `colors`, format `choice`.

Define subsections in `src/catalog/categories.js`; a game may have `subcategory` alongside its main `category`. New beginner listening trainers use `category: 'primary'`, `subcategory: 'listening'`. Do not also list them directly in the category. Subsection contents/counts derive from ready games; hide empty subsections.

Home has fully clickable section cards with title, short description, and trainer count, arranged in columns on wide screens, two columns on intermediate screens, and a column on narrow screens. Trainer cards show the title, interaction format, and a large «Начать» link.

Section route: `#/category/<id>`; existing `#/game/<id>` links remain. Browser Back/Forward, reload, and direct section links work. Move focus to main content on navigation. Unknown sections/games show a message and return link.

## Metadata and loading

Controlled `facets` (grade, learning topic, format, language) and `src/catalog/filtering.js` remain as educational metadata. They are not home-page filters or tag lists. Grade and appearance are independent; audience-recommendation sources are documented in `docs/THEMES.md`.

Assign one section by the main objective and retain suitable facets. Shared topics include `literary-devices`, `months-seasons`, `place-prepositions`, and `orthography`; `word-search` covers word search, including word snakes.

Load games lazily with `import()` on opening. Home and section pages do not load game modules. Paths and hash navigation support a GitHub Pages subdirectory.





«Полные и неполные предложения» is placed in `middle-level` as requested by the owner. It covers complete and incomplete sentences in five four-question sections; grades 5–8 are provisional. Its controlled topic is `syntax`.


The owner requested three error-focused trainers for Russian-medium ENT preparation on December 18, 2026: a literature analysis trainer and separate complete Russian language and Russian literature variants. All three belong in `ent` as explicitly requested, despite the usual `tests` placement for complete multi-topic variants.

