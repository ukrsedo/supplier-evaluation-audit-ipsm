# Оцінка та аудит постачальників — IPSM

Україномовний HTML-прототип. `index.html` — точка входу для публікації; каталог `slides/` містить окремі файли погоджених слайдів.

## Погоджені слайди

- `slides/slide-00-title.html` — титульний слайд
- `slides/slide-01-losses.html` — втрати від неефективного управління договорами та постачальниками
- `slides/slide-02-transaction-costs.html` — трансакційні витрати, неповні договори, moral hazard та оцінювання постачальників
- `slides/slide-03-supplier-cycle.html` — цикл SRM
- `slides/slide-04-supplier-performance-pyramid.html` — піраміда управління якістю роботи постачальників
- `slides/slide-05-supplier-performance-cycle.html` — цикл управління якістю роботи постачальників (адаптація слайда 31)
- `slides/slide-06-supplier-performance-metrics.html` — стандартизовані показники результативності та вправа з типами постачальників
- `slides/slide-08-public-procurement-supplier-evaluation.html` — вправа з вибору KPI для публічних закупівель (оновлена версія)
- `slides/slide-09-supplier-performance-assessment-card.html` — спільна інтерактивна картка чотирьох Zoom-груп: кожна група зберігає свою оцінку, а всі вкладки показують результати всіх груп після синхронізації онлайн.

Для онлайн-синхронізації потрібні Cloudflare Worker і D1. Інструкція та файли розгортання: каталог `api/`. До розгортання Worker сторінка чесно показує, що онлайн-сесію не підключено; GitHub Pages сама по собі не зберігає спільні дані.
