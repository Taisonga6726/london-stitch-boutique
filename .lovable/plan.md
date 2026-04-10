

## ИИ-чат-бот для Lora's Craft

Для работы ИИ-чата нужен бэкенд. Подключим Lovable Cloud (Supabase) — это даст ИИ-шлюз, базу данных для хранения чатов и edge function.

### Архитектура

```text
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Chat Widget │────▶│ Edge Function     │────▶│ Lovable AI      │
│  (React)     │     │ /chat-assistant   │     │ Gateway (Gemini) │
└──────────────┘     └──────────────────┘     └─────────────────┘
       │                     │
       │              ┌──────┴──────┐
       └─────────────▶│  Supabase   │
                      │  DB: chats, │
                      │  messages,  │
                      │  tickets    │
                      └─────────────┘
```

### Компоненты

**1. БД (3 таблицы)**
- `chat_sessions` — id, name, phone, created_at, has_ticket, status (active/closed)
- `chat_messages` — id, session_id, role (user/assistant/system), content, created_at
- `chat_tickets` — id, session_id, reason, created_at, status (open/resolved)

**2. Edge Function `chat-assistant`**
- Получает историю сообщений + session_id
- System prompt содержит каталог товаров (название, цена, описание, наличие)
- ИИ помогает выбрать товар, считает итог, оформляет заявку (создаёт Order в localStorage-формате)
- Если пользователь просит оператора → создаёт тикет в `chat_tickets`
- Стриминг ответов (SSE)

**3. Виджет `ChatWidget.tsx`** (правый нижний угол)
- Кнопка с иконкой чата (MessageCircle)
- При открытии: форма ввода имени + телефона + чекбокс «Принимаю политику конфиденциальности»
- После регистрации: чат-интерфейс с историей сообщений
- Кнопка «Позвать оператора»
- Markdown-рендеринг ответов ИИ

**4. Админка — вкладка «Чаты»**
- Список всех сессий (имя, телефон, дата, статус, есть ли тикет)
- Просмотр переписки
- Тикеты помечены значком
- Фильтр: все / с тикетами / активные

### Файлы

| Файл | Действие |
|---|---|
| Миграция БД | 3 таблицы + RLS |
| `supabase/functions/chat-assistant/index.ts` | Edge function с ИИ |
| `src/components/ChatWidget.tsx` | Виджет чата |
| `src/App.tsx` | Добавить `<ChatWidget />` |
| `src/pages/Admin.tsx` | Вкладка «Чаты» |
| `src/lib/translations.ts` | Ключи для чата |

### System prompt ИИ

ИИ получит полный каталог товаров (из БД/products) и будет:
- Отвечать на вопросы о товарах на языке пользователя
- Помогать выбрать сумку/аксессуар
- Считать стоимость заказа
- Оформлять заявку (возвращать structured output с данными заказа)
- При затруднениях — предлагать связаться с оператором

