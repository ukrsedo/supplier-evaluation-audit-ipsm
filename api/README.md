# Спільна дошка результатів для Zoom-груп

Cloudflare Worker `supplier-evaluation-sync` зберігає групові результати в D1. Слайд 9 і слайд 11 мають окремі ключі дошки, щоб їхні відповіді не перезаписували одна одну.

- Слайд 9: `slide-09-shared` — `GET /api/results`, `PUT /api/groups/1..4` і `DELETE /api/groups/1..4`.
- Слайд 11: `slide-11-audit` — `GET /api/boards/slide-11-audit/results`, `PUT /api/boards/slide-11-audit/groups/1..4` і `DELETE /api/boards/slide-11-audit/groups/1..4`.
- На слайді 9 групу обирають зі списку, а всі результати видно разом. Для видалення натисніть «Видалити результат» у потрібній групі та підтвердьте дію.
- Слайд опитує дошку кожні 4 секунди. Усі учасники бачать спільні оновлення.
- D1: база `supplier-evaluation-sync`, таблиця `supplier_evaluation_results`, binding `DB`.
- Дозволене джерело запитів: `https://ukrsedo.github.io`.

## Розгортання Worker

Worker `supplier-evaluation-sync` розгорнуто з `worker.js`. Binding `DB` та D1-схема залишаються тими самими.

Не вводьте конфіденційні дані постачальників: сторінка публічна, і будь-хто з посиланням може переглядати, змінювати або видаляти результати груп.
