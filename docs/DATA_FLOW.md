# Data Flow — Unii Stock Summary

เอกสารอธิบายว่าข้อมูลจาก API ไหลผ่านโค้ดส่วนไหนบ้าง จนแสดงเป็นตาราง **ซื้อ / ขาย / คงเหลือ**

1. [วิธีนับออเดอร์ในแต่ละส่วน](#1-วิธีนับออเดอร์ในแต่ละส่วน)
2. [จุดที่ map ข้อมูลออเดอร์](#2-จุดที่-map-ข้อมูลออเดอร์)
3. [แต่ละส่วนของตารางมาจากไหน](#3-แต่ละส่วนของตารางมาจากไหน)

---

## ภาพรวม

```
pages/*.vue  onMounted → stock.fetchAll()
        │
        ▼
useApi.ts          GET /Stock/query-transaction-demo  +  GET /category/query-product-demo
        │
        ▼
useStock.ts        flatten()  →  lineItems[]   (1 แถว = 1 เกรด ของ 1 สินค้า ใน 1 ออเดอร์)
        │
        ▼
useFilters.ts      applyFilters()  →  buyLines / sellLines
        │
        ├─ summarizeTrade(buyLines)    → buySummary     → TradeTable (ซื้อ)
        ├─ summarizeTrade(sellLines)   → sellSummary    → TradeTable (ขาย)
        └─ summarizeBalance(ทั้งหมด)    → balanceSummary → BalanceTable (คงเหลือ)
```

**API ที่ใช้**

| API | ใช้ทำอะไร |
|---|---|
| `GET /Stock/query-transaction-demo` | ตัวเลขทั้งหมด: `buyTransaction` (ซื้อ), `sellTransaction` (ขาย) |
| `GET /category/query-product-demo` | ชื่อ Category / SubCategory (API ออเดอร์มีแค่รหัส) และตัวเลือกใน dropdown ตัวกรอง |

---

## 1. วิธีนับออเดอร์ในแต่ละส่วน

### หลักการ: นับเลขออเดอร์ไม่ซ้ำ (unique `orderId`)

ใน `summarizeTrade` แต่ละกลุ่มเก็บเลขออเดอร์ไว้ใน `Map` — [`app/utils/summary.ts`](../app/utils/summary.ts) ฟังก์ชัน `add()`:

```ts
acc._orders.set(l.orderId, l.orderFinishedDate)   // ใส่ orderId เดิมซ้ำ ก็ยังมีตัวเดียว
```

จากนั้น `finish()` แปลงเป็น `orderIds[]` เรียงตามวันที่ (เก่า → ใหม่) → จำนวนออเดอร์ที่แสดง = `orderIds.length`

### แต่ละระดับในตารางนับแยกกัน

| ระดับ | นับอะไร | ตัวอย่าง (ซื้อ · พลาสติก) |
|---|---|---|
| แถว SubCategory | ออเดอร์ที่มีสินค้านี้ | 0101 = 71, 0102 = 14, 0103 = 1 |
| แถว Category | ออเดอร์ที่มีสินค้าใดก็ได้ในหมวด (ไม่นับซ้ำ) | **74** (ไม่ใช่ 86 เพราะ 12 ออเดอร์มีพลาสติกมากกว่า 1 ชนิด) |
| แถวรวมทั้งหมด | ออเดอร์ทั้งหมดของฝั่งนั้น | ซื้อ 83 · ขาย 110 |

> **ทำไมจำนวนออเดอร์มากกว่าจำนวน SubCategory?**
> SubCategory (เช่น พลาสติกมี 23 ชนิดใน API สินค้า) คือ *ชนิดสินค้า* ส่วนออเดอร์คือ *จำนวนครั้งที่ซื้อ/ขาย*
> สินค้าชนิดเดียวถูกซื้อได้หลายครั้ง เช่น 0101 ถูกขายไป 95 ออเดอร์
> และตารางแสดงเฉพาะ SubCategory ที่มีออเดอร์จริง (พลาสติกมีแค่ 0101–0103)

### แต่ละส่วนนับอย่างไร

| ส่วน | ข้อมูลที่ใช้นับ | ฟังก์ชัน |
|---|---|---|
| **ซื้อ** | `buyLines` (มาจาก `buyTransaction`) | `summarizeTrade` → `orderIds` |
| **ขาย** | `sellLines` (มาจาก `sellTransaction`) | `summarizeTrade` → `orderIds` |
| **คงเหลือ** | ไม่นับออเดอร์ — รวมเฉพาะ กก. และบาท ของทั้งสองฝั่ง แล้วนำมาลบกัน | `summarizeBalance` |

### สิ่งที่มีผลต่อการนับ

- แถวที่ `quantity` เป็น `"0"` ถูกตัดทิ้งตั้งแต่ตอน map → ออเดอร์ที่มีแต่เกรดว่างไม่ถูกนับ
- ตัวกรองทำงาน **ก่อน** นับ เช่น เลือกเกรด B → นับเฉพาะออเดอร์ที่มีเกรด B

---

## 2. จุดที่ map ข้อมูลออเดอร์

| ขั้น | ไฟล์ | ทำอะไร |
|---|---|---|
| ① เริ่มยิง API | [`app/pages/buy.vue`](../app/pages/buy.vue) (และ `sell.vue`, `balance.vue`, `debug.vue`) | `onMounted(() => stock.fetchAll())` — ยิงทุกครั้งที่เข้าหน้า |
| ② เรียก API | [`app/composables/useStock.ts`](../app/composables/useStock.ts) `fetchAll()` → [`app/composables/useApi.ts`](../app/composables/useApi.ts) | `Promise.all([getTransactions(), getProducts()])` แล้วเก็บลง `useState` (ไม่ยิงซ้อนถ้ากำลังโหลดอยู่) |
| ③ ทำตารางค้นหาชื่อ | `useStock.ts` `categoryMap`, `subCategoryMap` | แปลงรหัส → ชื่อ เช่น `"0101"` → "ขวดน้ำPETใสในเครือเป๊ปซี่" |
| ④ **map หลัก** | `useStock.ts` **`flatten()`** | วน **ออเดอร์ → สินค้า (`requestList`) → เกรด** แล้วสร้าง `LineItem` |
| ⑤ รวมซื้อและขาย | `useStock.ts` `lineItems` | `[...flatten(buy, 'buy'), ...flatten(sell, 'sell')]` |
| ⑥ กรอง | [`app/composables/useFilters.ts`](../app/composables/useFilters.ts) → `applyFilters()` ใน [`app/utils/summary.ts`](../app/utils/summary.ts) | กรองแล้วแยกเป็น `buyLines` / `sellLines` |
| ⑦ สรุป | `useFilters.ts` | `buySummary`, `sellSummary` (`summarizeTrade`) และ `balanceSummary` (`summarizeBalance`) |

### ข้อมูลก่อนและหลัง `flatten()`

```
API (ซ้อน 3 ชั้น)                              LineItem (แบนเหลือชั้นเดียว)
order ─ orderId, orderFinishedDate/Time   →   orderId, orderFinishedDate, orderFinishedTime, type
  └ requestList[] ─ categoryID, subCategoryID → categoryId + categoryName      (จาก categoryMap)
                                                 subCategoryId + subCategoryName (จาก subCategoryMap)
      └ requestList[] ─ grade, price,          → grade, price,
                        quantity ("34"),          quantity: Number("34") = 34   ← แปลง string → number
                        total                     total
```

ตัวอย่างจริง: ออเดอร์ `CUNIIPRO20240409110012` มี 2 สินค้า (0523, 0101) × 4 เกรด = 8 รายการใน API
→ หลัง `flatten()` เหลือ **2 แถว** (ตัดเกรดที่ quantity = 0 ออก)

### การ map สำหรับหน้าต่างรายละเอียด

| หน้าต่าง | ฟังก์ชัน | ที่มาของข้อมูล |
|---|---|---|
| รายออเดอร์ของ 1 สินค้า ([`OrderDetailModal.vue`](../app/components/common/OrderDetailModal.vue)) | `summarizeOrders()` ใน `summary.ts` | `LineItem` ที่ผ่านตัวกรองแล้ว → รวมเป็น 1 แถวต่อออเดอร์ |
| สินค้าทั้งหมดในออเดอร์ ([`OrderFullDetail.vue`](../app/components/common/OrderFullDetail.vue)) | `getOrder()` ใน `useStock.ts` | ออเดอร์ต้นฉบับจาก API → map ใหม่ **ไม่ผ่านตัวกรอง** |

---

## 3. แต่ละส่วนของตารางมาจากไหน

### ตารางซื้อ / ขาย — [`app/components/common/TradeTable.vue`](../app/components/common/TradeTable.vue)

หน้า `buy.vue` ส่งข้อมูลเข้า component (`sell.vue` เหมือนกันแต่ใช้ `sellSummary`):

```vue
<CommonTradeTable
  type="buy"
  :groups="filter.buySummary.groups"
  :grand="filter.buySummary.grand"
  :grades="filter.visibleGrades"
/>
```

| ส่วนของตาราง | โค้ดใน template | ที่มา (`TradeRow`) | คำนวณใน `add()` ของ `summary.ts` |
|---|---|---|---|
| แถว Category | `v-for="g in groups"` | `g.categoryName`, `g.subtotal` | รวมทุกแถวในหมวด |
| แถว SubCategory | `v-for="r in g.rows"` (แสดงเมื่อกางหมวด) | `r.subCategoryName` | – |
| จำนวนรวม (กก.) | `fmtNum(r.quantity)` | `quantity` | `+= l.quantity` |
| ราคา (ช่วง) | `fmtPriceRange(r.priceMin, r.priceMax)` | `priceMin` / `priceMax` | `Math.min` / `Math.max` ของ `l.price` |
| เกรด A–D (กก.) | `r.grades[gr]` | `grades` | `grades[l.grade] += l.quantity` |
| เลขออเดอร์ | `<CommonOrderIdList :ids="r.orderIds">` | `orderIds` | `_orders.set(l.orderId)` (ไม่ซ้ำ) |
| ยอดรวม (บาท) | `fmtBaht(r.total)` | `total` | `+= l.total` (ใช้ค่า `total` จาก API ตรงๆ) |
| แถวรวมทั้งหมด | `<tfoot>` | `grand` | รวมทุกแถว |
| หน้าต่างรายออเดอร์ | `detailLines` | `buyLines` / `sellLines` กรองเฉพาะ `subCategoryId` นั้น | `summarizeOrders()` |

### ตารางคงเหลือ — [`app/components/balance/BalanceTable.vue`](../app/components/balance/BalanceTable.vue)

หน้า `balance.vue` ส่ง `filter.balanceSummary` (คำนวณจากแถวทั้งซื้อและขายรวมกัน)

| คอลัมน์ | ที่มา (`addBalance()` ใน `summary.ts`) |
|---|---|
| ซื้อรวม (กก.) / ยอดซื้อ (บาท) | รวม `quantity` / `total` ของแถวที่ `type === 'buy'` |
| ขายรวม (กก.) / ยอดขาย (บาท) | รวม `quantity` / `total` ของแถวที่ `type === 'sell'` |
| **จำนวนคงเหลือ (กก.)** | `remainQty = buyQty − sellQty` |
| **จำนวนเงินคงเหลือ (บาท)** | `remainTotal = buyTotal − sellTotal` |

ค่าติดลบ (ขายมากกว่าซื้อในช่วงที่เลือก) แสดงเป็นสีแดง

### ส่วนอื่นที่ใช้ข้อมูลชุดเดียวกัน

| ส่วน | ไฟล์ | ใช้ข้อมูล |
|---|---|---|
| การ์ดด้านบน (ซื้อ) | [`app/components/buy/BuyHighlights.vue`](../app/components/buy/BuyHighlights.vue) | `buySummary.grand` — `quantity`, `total`, `priceMin/Max`, `orderIds.length` |
| การ์ดด้านบน (ขาย) | [`app/components/sell/SellHighlights.vue`](../app/components/sell/SellHighlights.vue) | `sellSummary.grand` |
| การ์ดด้านบน (คงเหลือ) | [`app/components/balance/BalanceHighlights.vue`](../app/components/balance/BalanceHighlights.vue) | `balanceSummary.grand` |
| สรุปด้านล่างทุกหน้า | [`app/components/common/TotalsSummary.vue`](../app/components/common/TotalsSummary.vue) | `buySummary.grand` − `sellSummary.grand` |

> ทุกส่วนคำนวณจาก `filteredLines` ชุดเดียวกัน → ตัวเลขในตาราง การ์ด และสรุปด้านล่าง **ตรงกันเสมอ** ไม่ว่าจะเลือกตัวกรองแบบไหน

---

## ข้อควรรู้เกี่ยวกับข้อมูลจาก API

- `quantity` ส่งมาเป็น **string** (เช่น `"34"`, `"12.5"`) → แปลงเป็นตัวเลขใน `flatten()`
- **230 แถว** มี `total` ≠ `price × quantity` (เช่น เกรด B หลายแถวมี `total = 0`) → ระบบใช้ค่า `total` จาก API ตามที่ได้รับ
- `transactionParties` (ผู้ขาย / ผู้ขนส่ง / ผู้รับซื้อ) มีในฝั่งซื้อ แต่ฝั่งขายเป็น `null`
- ทุก `subCategoryID` ในออเดอร์อยู่ใต้ Category ที่ถูกต้องตาม API สินค้า และไม่มีรหัสซ้ำ
