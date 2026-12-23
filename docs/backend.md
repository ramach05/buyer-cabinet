# Бэкенд: схема, API и переходы

Предложение серверной части для кабинета покупателя. Прототип остаётся статическим: этот документ показывает, как заявка, подбор, счёт и оплата переносятся на сервер без изменения пользовательского сценария.

## Границы

- Покупатель видит только заявки своей организации.
- Менеджер видит свои и командные заявки.
- Сервер — источник истины по статусам, суммам и доступности счёта.
- Все мутации идемпотентны, каждое изменение пишется в аудит.
- PDF счёта формируется на сервере и версионируется.

## Модель данных

```mermaid
erDiagram
    organizations ||--o{ users : has
    organizations ||--o{ orders : owns
    orders ||--o{ order_lines : contains
    order_lines ||--o{ line_offers : matched_by
    orders ||--o{ invoices : billed_by
    invoices ||--o{ invoice_lines : snapshots
    invoices ||--o{ payments : paid_by
    orders ||--o{ order_events : audited_by

    organizations {
        uuid id PK
        text name
        text inn
        text kpp
        text kind
    }
    users {
        uuid id PK
        uuid organization_id FK
        text email
        text role
    }
    orders {
        uuid id PK
        uuid buyer_organization_id FK
        text number
        text stage
        text payment_status
        timestamptz created_at
    }
    order_lines {
        uuid id PK
        uuid order_id FK
        text client_name
        integer quantity
        text unit
        text status
    }
    line_offers {
        uuid id PK
        uuid order_line_id FK
        text supplier_name
        text supplier_sku
        bigint unit_price_kopecks
        bigint line_total_kopecks
        text shipping_eta
        text status
    }
    invoices {
        uuid id PK
        uuid order_id FK
        text number
        text status
        integer version
        text file_key
        timestamptz issued_at
    }
    invoice_lines {
        uuid id PK
        uuid invoice_id FK
        uuid line_offer_id FK
        text name
        integer quantity
        bigint unit_price_kopecks
        bigint line_total_kopecks
    }
    payments {
        uuid id PK
        uuid invoice_id FK
        bigint amount_kopecks
        text status
        text provider_payment_id
        timestamptz paid_at
    }
    order_events {
        uuid id PK
        uuid order_id FK
        uuid actor_id FK
        text event_type
        jsonb payload
        timestamptz created_at
    }
```

## PostgreSQL DDL

```sql
create type order_stage as enum (
  'received', 'matching', 'clarification', 'offer_ready', 'confirmed', 'shipped', 'cancelled'
);
create type payment_status as enum (
  'not_issued', 'unpaid', 'paid', 'refunded', 'invoice_cancelled'
);
create type line_status as enum ('pending', 'matched', 'excluded');

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  inn char(10),
  kpp char(9),
  kind text not null check (kind in ('buyer', 'supplier')),
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id),
  email text not null unique,
  role text not null check (role in ('buyer', 'manager', 'admin')),
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  buyer_organization_id uuid not null references organizations (id),
  number text not null,
  stage order_stage not null default 'received',
  payment_status payment_status not null default 'not_issued',
  created_at timestamptz not null default now(),
  unique (buyer_organization_id, number)
);

create table order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  client_name text not null,
  quantity integer not null check (quantity > 0),
  unit text not null,
  status line_status not null default 'pending'
);

create table line_offers (
  id uuid primary key default gen_random_uuid(),
  order_line_id uuid not null references order_lines (id) on delete cascade,
  supplier_name text not null,
  supplier_sku text not null,
  unit_price_kopecks bigint not null check (unit_price_kopecks >= 0),
  line_total_kopecks bigint not null check (line_total_kopecks >= 0),
  shipping_eta text,
  status text not null default 'proposed' check (status in ('proposed', 'selected', 'rejected')),
  created_at timestamptz not null default now()
);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id),
  number text not null,
  status text not null check (status in ('draft', 'issued', 'cancelled')),
  version integer not null default 1,
  file_key text,
  issued_at timestamptz,
  unique (order_id, version)
);

create table invoice_lines (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices (id) on delete cascade,
  line_offer_id uuid not null references line_offers (id),
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_kopecks bigint not null check (unit_price_kopecks >= 0),
  line_total_kopecks bigint not null check (line_total_kopecks >= 0)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices (id),
  amount_kopecks bigint not null check (amount_kopecks > 0),
  status text not null check (status in ('pending', 'succeeded', 'refunded')),
  provider_payment_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  actor_id uuid references users (id),
  event_type text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index orders_buyer_stage_idx on orders (buyer_organization_id, stage);
create index order_events_order_created_idx on order_events (order_id, created_at desc);
```

Проверку `line_total` в `line_offers` лучше вынести в триггер или считать в приложении: подзапрос в `check` PostgreSQL не разрешает. В рабочей схеме сумма хранится как снимок и проверяется сервисом при записи.

## API

| Метод  | Путь                                      | Назначение                                 | Правила                                        |
| ------ | ----------------------------------------- | ------------------------------------------ | ---------------------------------------------- |
| `GET`  | `/api/orders/{id}`                        | Заявка со строками, предложениями и счётом | Только своя организация                        |
| `POST` | `/api/orders/{id}/lines/{lineId}/resolve` | Исключить позицию или вернуть в подбор     | `Idempotency-Key`, статус `clarification`      |
| `POST` | `/api/orders/{id}/confirm`                | Подтвердить предложение                    | `Idempotency-Key`, статус `offer_ready`        |
| `GET`  | `/api/orders/{id}/invoice.pdf`            | Подписанная ссылка на актуальную версию    | Только при `available`                         |
| `POST` | `/api/invoices/{id}/payments`             | Создать платёж                             | Сумма сверяется с `invoice_lines`              |
| `POST` | `/api/webhooks/bank`                      | Подтверждение оплаты                       | Проверка подписи, повторная доставка безопасна |

Мутации возвращают новое состояние заявки, а не только `200 OK`: клиент не собирает статус из нескольких запросов.

## Переходы

| Из                                                                  | Событие                      | В               | Условие                                 |
| ------------------------------------------------------------------- | ---------------------------- | --------------- | --------------------------------------- |
| `received`                                                          | менеджер начал подбор        | `matching`      | есть хотя бы одна строка                |
| `matching`                                                          | все строки обработаны        | `offer_ready`   | нет `pending`                           |
| `matching`                                                          | нет товара по строке         | `clarification` | есть `pending` с причиной               |
| `clarification`                                                     | покупатель исключил строку   | `offer_ready`   | нет `pending`                           |
| `clarification`                                                     | покупатель оставил в подборе | `matching`      | есть `pending`                          |
| `offer_ready`                                                       | покупатель подтвердил        | `confirmed`     | все суммы зафиксированы                 |
| `confirmed`                                                         | склад отгрузил               | `shipped`       | есть подтверждение отгрузки             |
| `received`, `matching`, `clarification`, `offer_ready`, `confirmed` | отмена                       | `cancelled`     | до отгрузки                             |
| `shipped`                                                           | возврат                      | `cancelled`     | только через отдельный процесс возврата |

Оплата не входит в этот граф. `payment_status` меняется событиями `invoice.issued`, `payment.succeeded`, `payment.refunded`, `invoice.cancelled` и не влияет на `stage`.

## Доступ и безопасность

- Сессия: httpOnly cookie или короткоживущий JWT, обновление через refresh token.
- Проверка организации на уровне запроса, а не в интерфейсе.
- Роли: `buyer` читает свои заявки, `manager` меняет подбор, `admin` управляет справочниками.
- Все мутации с `Idempotency-Key` и записью в `order_events`.
- Файлы счетов в объектном хранилище, доступ по короткоживущей подписанной ссылке.
- Ошибки с корреляционным идентификатором, без внутренних деталей в ответе.

## Счёт и оплата

- Счёт формируется из снимка `invoice_lines` на момент выставления.
- Перевыставление создаёт новую версию, старая остаётся доступной в истории.
- `payment.succeeded` от банка проверяет подпись, сумму и валюту, затем идемпотентно обновляет `payments` и `orders.payment_status`.
- Возврат создаёт отдельную запись, а не переписывает историю.

## Стек

Fastify + zod или NestJS + class-validator; PostgreSQL и Prisma/Drizzle; PDF-рендер в отдельном воркере; Docker-образ и GitHub Actions; Sentry для ошибок, Prometheus для метрик. Для прототипа достаточно статики: этот документ не требует запуска сервера.
