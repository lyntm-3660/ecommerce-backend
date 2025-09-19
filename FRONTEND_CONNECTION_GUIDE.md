# 🔗 Hướng dẫn kết nối Frontend với Backend

## ✅ **Trạng thái kết nối: HOÀN THÀNH**

Backend đã được cấu hình để kết nối với frontend Svelte chạy trên cổng 5173.

---

## 🌐 **Cấu hình CORS**

Backend đã được cấu hình CORS để cho phép kết nối từ frontend:

```typescript
app.enableCors({
  origin: 'http://localhost:5173',  // Frontend URL
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
});
```

---

## 🚀 **Backend Status**

- ✅ **Server:** Chạy trên `http://localhost:3000`
- ✅ **CORS:** Đã cấu hình cho `http://localhost:5173`
- ✅ **Database:** MySQL với dữ liệu đầy đủ
- ✅ **Authentication:** JWT hoạt động
- ✅ **APIs:** Tất cả endpoints đã sẵn sàng

---

## 📊 **Dữ liệu có sẵn**

### 👤 **Users (3)**
- **Admin:** `admin@admin.com` / `password`
- **User 1:** `user@user.com` / `password`
- **User 2:** `jane@example.com` / `password`

### 📂 **Categories (3)**
- **Nữ** (17 sản phẩm)
- **Nam** (16 sản phẩm)
- **Trẻ em** (17 sản phẩm)

### 👕 **Products (50)**
- Đầy đủ thông tin: tên, mô tả, giá, hình ảnh, sizes, stock
- Phân loại theo category và subcategory
- Hỗ trợ tìm kiếm và lọc

### 🛒 **Cart & Orders**
- Cart system hoạt động với session
- 5 orders mẫu với các trạng thái khác nhau
- 30 order items

### ⭐ **Reviews (12)**
- 12 reviews mẫu với ratings 4-5 sao
- Hỗ trợ helpful votes
- Có hình ảnh đính kèm

---

## 🔧 **Cách kết nối từ Frontend**

### 1. **Base URL**
```javascript
const API_BASE_URL = 'http://localhost:3000';
```

### 2. **Authentication**
```javascript
// Login
const response = await fetch('http://localhost:3000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include', // Quan trọng cho CORS
  body: JSON.stringify({
    email: 'user@user.com',
    password: 'password'
  })
});

const data = await response.json();
const token = data.accessToken;

// Sử dụng token cho các API khác
const apiResponse = await fetch('http://localhost:3000/products', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  credentials: 'include'
});
```

### 3. **CORS Headers**
Đảm bảo frontend gửi request với:
- `credentials: 'include'` hoặc `credentials: true`
- `Content-Type: 'application/json'` cho POST/PUT requests
- `Authorization: 'Bearer <token>'` cho protected routes

---

## 🧪 **Test APIs**

### Test Public APIs (không cần auth):
```bash
# Categories
curl -H "Origin: http://localhost:5173" http://localhost:3000/categories

# Products
curl -H "Origin: http://localhost:5173" "http://localhost:3000/products?page=1&limit=5"
```

### Test Protected APIs (cần auth):
```bash
# Login
curl -H "Origin: http://localhost:5173" -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@user.com","password":"password"}'

# Products với auth
curl -H "Origin: http://localhost:5173" \
  -H "Authorization: Bearer <token>" \
  http://localhost:3000/products
```

---

## 📝 **Response Format**

Tất cả API responses đều có format chuẩn:

```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    // Dữ liệu trả về
  }
}
```

---

## ⚠️ **Lưu ý quan trọng**

1. **CORS:** Backend chỉ cho phép kết nối từ `http://localhost:5173`
2. **Credentials:** Phải sử dụng `credentials: 'include'` trong fetch requests
3. **Authentication:** JWT token có thời hạn, cần refresh khi hết hạn
4. **Database:** Dữ liệu đã được seed sẵn, sẵn sàng để test

---

## 🎯 **Sẵn sàng cho Frontend**

Backend đã hoàn toàn sẵn sàng để frontend Svelte kết nối và sử dụng. Tất cả APIs đã được test và hoạt động bình thường với CORS đã được cấu hình đúng cho cổng 5173.





