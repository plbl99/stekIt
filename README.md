# UI Tests — AB Payments

Автоматизированные UI тесты для личного кабинета [app.stage.p.ab-payments.ru](https://app.stage.p.ab-payments.ru).

## Стек

- [Playwright](https://playwright.dev/) — фреймворк для E2E тестирования
- Node.js (ES modules)
- Авторизация через API (без UI логина)

## Структура проекта

```
├── global-setup.js          # API авторизация перед запуском тестов
├── playwright.config.js     # Конфигурация Playwright
├── .env                     # Переменные окружения (не коммитится)
├── auth/                    # Сохранённый storageState (не коммитится)
├── tests/
│   ├── minSum.spec.js       # ТК1: Минимальная сумма платежа
│   └── finalSum.spec.js     # ТК2: Расчет финальной суммы
└── src/ui/
    ├── pages/
    │   └── lkMainPage.js    # Page Object для главной страницы ЛК
    └── fixtures/
        └── index.js         # Кастомные фикстуры (lkMainPage, langEN)
```

## Установка

```bash
npm install
npx playwright install chromium
```

## Настройка окружения

Создать файл `.env` в корне проекта:

```env
BASE_URL=https://app.stage.p.ab-payments.ru
API_URL=https://abp-api.stage.p.ab-payments.ru
USER_NAME=someValue
USER_PASSWORD=someValue
```

## Запуск тестов

```bash
# Запустить все тесты
npx playwright test

# Запустить конкретный тест
npx playwright test tests/minSum.spec.js
npx playwright test tests/finalSum.spec.js

# Открыть HTML отчёт после запуска
npx playwright show-report
```

## Как работает авторизация

Перед запуском тестов `globalSetup` выполняет API авторизацию в три шага:

1. `POST /v1/auth/email/confirm` — запрос подтверждения email, получение `confirmId`
2. `POST /v1/auth/email/confirm/verify` — подтверждение OTP кода `000000`
3. `POST /v1/auth/login` — логин, получение `accessToken`

Токен сохраняется в `auth/user.json` как `storageState`. Все тесты стартуют с уже авторизованной сессией — без повторного логина в каждом тесте.

## Тест кейсы

### ТК1 — Минимальная сумма платежа (`minSum.spec.js`)

**Шаги:**

1. Открыть `/?paymentCommonType=fiat&direction=SEND`
2. Выбрать валюту USD в поле "Сумма к получению"
3. Ввести значение `2000`

**Проверки:**

- Под полем "К оплате" отображается сообщение об ошибке с минимальной суммой
- Сумма N в сообщении равна `payload.send.currencySend[0].minAmount` из ответа `/v2/payment/currency/available`
- Кнопка "Продолжить" неактивна

### ТК2 — Расчет финальной суммы (`finalSum.spec.js`)

**Шаги:**

1. Открыть `/?paymentCommonType=fiat&direction=SEND`
2. Выбрать валюту USD в поле "Сумма к получению"
3. Ввести значение `6000`

**Проверки:**

- В поле Fee отображается текст:
  `Additional flat fee of <N1> RUB added as the transaction amount is less than <N2> RUB`
- N1 равно `payload.fixedFeeAmount` из ответа `/v1/payment/calculate/amount`
- N2 равно `payload.fixedFeeThreshold` из ответа `/v1/payment/calculate/amount`
- Текст проверяется целиком, включая форматирование чисел с пробелами
- Кнопка "Продолжить" активна
