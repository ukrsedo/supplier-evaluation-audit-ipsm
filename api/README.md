# Спільна дошка результатів для Zoom-груп

Cloudflare Worker `supplier-evaluation-sync` зберігає групові результати в D1. Слайд 9 і слайд 11 мають окремі ключі дошки, щоб їхні відповіді не перезаписували одна одну.

- Слайд 9: `slide-09-shared` — чинні маршрути `/api/results` і `/api/groups/1..4`.
- Слайд 11: `slide-11-audit` — `GET /api/boards/slide-11-audit/results` і `PUT /api/boards/slide-11-audit/groups/1..4`.
- Слайд опитує дошку кожні 4 секунди. Всі збережені результати видно всім учасникам у відповідних вкладках груп.
- D1: база `supplier-evaluation-sync`, таблиця `supplier_evaluation_results`, binding `DB`.
- Дозволене джерело запитів: `https://ukrsedo.github.io`.

## Розгортання Worker

У Cloudflare → Workers & Pages → `supplier-evaluation-sync` → Edit Code замініть код із `worker.js` і натисніть Deploy. Binding `DB` та D1-схема залишаються тими самими.

Не вводьте конфіденційні дані постачальників: сторінка публічна, і будь-хто з посиланням може переглядати або змінювати результати груп.
