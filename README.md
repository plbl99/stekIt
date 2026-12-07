# Автотесты Playwright: уровень «Район»

E2E-тесты раздела «Адресный фонд» → «Адреса проживающих» на стенде [https://demo.app.stack-it.ru/fl/](https://demo.app.stack-it.ru/fl/).

Пять сценариев закрывают требования задания и две дополнительные проверки отмены.

## Тесты

| Файл | Сценарий |
| --- | --- |
| `tests/address-fund-add-district.spec.js` | Диалог «Район (создание)»: поля и кнопки, сохранение, строка в таблице, удаление тестовой записи |
| `tests/address-fund-add-district.spec.js` | Отмена добавления: диалог закрывается, строки в таблице нет |
| `tests/address-fund-edit-district.spec.js` | Создание записи, диалог «Район (редактирование)» с предзаполненным названием, смена имени, новое имя в таблице, удаление |
| `tests/address-fund-delete-district.spec.js` | Создание записи, выбор чекбоксом, диалог «Вы уверены», подтверждение, строка исчезает |
| `tests/address-fund-delete-district.spec.js` | Отмена удаления: после «Нет» запись остаётся, затем тестовая строка удаляется |

В диалоге редактирования кнопка «Сохранить» остаётся неактивной, пока фокус не уйдёт из изменённого поля. Тест редактирования кликает «Номер в списке» и только после этого нажимает «Сохранить».

## Авторизация

`global-setup.js` логинится через SSO API, без формы и popup, и сохраняет сессию в `auth/user.json`. В `playwright.config.js` этот файл указан как `storageState`, поэтому тесты стартуют уже авторизованными.

Цепочка: `GET /app/o2/authorize`, затем `POST /sso/app/login` (`username` и `password`), затем повторный authorize до `/oauth-callback` с `X-Auth-Token`. В файл сессии попадают cookie `SESSION` и `GSESSION-DEMO` и токен в `localStorage`. Перед сохранением setup проверяет `POST /app/o2/session-info`.

## Конфиг

`playwright.config.js` задаёт только то, что отличается от значений Playwright по умолчанию:

- каталог тестов — `tests` ;
- `globalSetup` — `global-setup.js`;
- таймаут теста — 120 секунд, действия и навигация — 35 секунд;
- `baseURL` из `.env`;
- `storageState: "auth/user.json"`;
- отчёт HTML, трейс только при падении;
- один проект: Desktop Chrome;
- `ignoreHTTPSErrors: true`.

Число воркеров конфиг не ограничивает. Три файла могут идти одновременно и писать в одну таблицу под одним пользователем, поэтому запуск ниже идёт с `--workers=1`.

## Структура

```
.
├── global-setup.js
├── playwright.config.js
├── package.json
├── src/
│   ├── fixtures/
│   │   └── addressFund.js          # фикстура addressFundPage
│   └── ui/pages/
│       └── addressFundPage.js      # страница «Адреса проживающих»
└── tests/
    ├── address-fund-add-district.spec.js
    ├── address-fund-edit-district.spec.js
    └── address-fund-delete-district.spec.js
```

Тесты импортируют `test` и `expect` из `src/fixtures/addressFund.js`. Фикстура создаёт `AddressFundPage` для каждого теста. Page object держит локаторы и действия: переход в раздел, диалог района, поиск строки, выбор чекбокса и подтверждение удаления.

`auth/`, `.env`, `test-results/` и `playwright-report/` в git не попадают.

## Установка

```bash
npm install
npx playwright install chromium
```

Файл `.env` в корне:

```env
BASE_URL=https://demo.app.stack-it.ru/fl/
USER_NAME=***
USER_PASSWORD=***
```

## Запуск

```bash
npx playwright test --workers=1
```

Отдельный файл:

```bash
npx playwright test address-fund-add-district.spec.js --workers=1
npx playwright test address-fund-edit-district.spec.js --workers=1
npx playwright test address-fund-delete-district.spec.js --workers=1
```

По названию:

```bash
npx playwright test -g "Отмена удаления оставляет запись" --workers=1
```

