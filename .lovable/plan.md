

## Добавление статуса «Отменён» для заказов

### Изменения

**1. `src/lib/products.ts`** — расширить тип статуса:
```
status: 'new' | 'progress' | 'done' | 'cancelled'
```

**2. `src/lib/translations.ts`** — добавить ключ:
- `admin.status.cancelled` → `Cancelled` / `Отменён`

**3. `src/pages/Admin.tsx`** — 4 точки изменения:
- `statusColor()` — добавить case `'cancelled'` (красный/серый стиль)
- `orderFilter` тип — добавить `'cancelled'`
- `orderCounts` — добавить подсчёт cancelled
- `orderFilterButtons` — добавить кнопку фильтра
- `<select>` статуса — добавить `<option value="cancelled">`
- Dashboard: добавить cancelled в список статусов

