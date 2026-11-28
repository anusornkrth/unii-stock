# stores/

โฟลเดอร์นี้เตรียมไว้สำหรับ **Pinia store** ของข้อมูลสำคัญในอนาคต
(เช่น ข้อมูลผู้ใช้ที่ login, token, การตั้งค่าที่ต้องใช้ทั้งแอป)

ตอนนี้ **ยังไม่ได้ใช้** ข้อมูลหน้าจอเก็บผ่าน composables แทน:

| ข้อมูล | อยู่ที่ |
|---|---|
| ข้อมูลจาก API (ออเดอร์ + ชนิดสินค้า) | `composables/useStock.ts` |
| ค่า filter + ผลสรุป ซื้อ/ขาย/คงเหลือ | `composables/useFilters.ts` |
| path ของ API | `composables/useApi.ts` |

## ตัวอย่างการสร้าง store

```ts
// stores/auth.ts
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<{ id: string, name: string } | null>(null)
  const isLoggedIn = computed(() => user.value !== null)
  return { user, isLoggedIn }
})
```

ไฟล์ใน `stores/` ถูก auto-import โดย `@pinia/nuxt` เรียกใช้ได้เลย: `const auth = useAuthStore()`
