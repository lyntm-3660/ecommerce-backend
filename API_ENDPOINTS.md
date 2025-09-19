# 🚀 Backend API Endpoints

## 📋 **Tổng quan**
- **Base URL:** `http://localhost:3000`
- **Frontend URL:** `http://localhost:5173`
- **Authentication:** JWT Bearer Token
- **Response Format:** JSON

---

## 🔐 **Authentication APIs**

### 1. Đăng ký
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "password123"
}
```

### 2. Đăng nhập
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 3. Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

### 4. Đăng xuất
```http
POST /auth/logout
Authorization: Bearer <token>
```

---

## 👤 **User APIs**

### 1. Lấy thông tin profile
```http
GET /users/profile
Authorization: Bearer <token>
```

### 2. Lấy danh sách users (Admin only)
```http
GET /users
Authorization: Bearer <admin_token>
```

### 3. Lấy thông tin user theo ID (Admin only)
```http
GET /users/:id
Authorization: Bearer <admin_token>
```

### 4. Xóa user (Admin only)
```http
DELETE /users/:id
Authorization: Bearer <admin_token>
```

---

## 📂 **Category APIs**

### 1. Lấy danh sách categories
```http
GET /categories
```

### 2. Lấy thông tin category theo ID
```http
GET /categories/:id
```

### 3. Tạo category mới (Admin only)
```http
POST /categories
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Thời trang nữ",
  "slug": "thoi-trang-nu",
  "description": "Mô tả danh mục",
  "image": "https://example.com/image.jpg",
  "isActive": true
}
```

### 4. Cập nhật category (Admin only)
```http
PATCH /categories/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Tên mới",
  "description": "Mô tả mới"
}
```

### 5. Xóa category (Admin only)
```http
DELETE /categories/:id
Authorization: Bearer <admin_token>
```

---

## 👕 **Product APIs**

### 1. Lấy danh sách products
```http
GET /products?page=1&limit=10&categoryId=1&search=áo&minPrice=100000&maxPrice=500000
```

### 2. Lấy thông tin product theo ID
```http
GET /products/:id
```

### 3. Lấy products theo category
```http
GET /products/category/:categoryId?page=1&limit=10
```

### 4. Tạo product mới (Admin only)
```http
POST /products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Áo thun nữ",
  "description": "Mô tả sản phẩm",
  "price": 150000,
  "comparePrice": 200000,
  "categoryId": 1,
  "subCategory": "Topwear",
  "sizes": ["S", "M", "L", "XL"],
  "stockQuantity": 50,
  "brand": "Fashion Brand",
  "isBestseller": true,
  "isActive": true
}
```

### 5. Cập nhật product (Admin only)
```http
PATCH /products/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Tên mới",
  "price": 200000
}
```

### 6. Xóa product (Admin only)
```http
DELETE /products/:id
Authorization: Bearer <admin_token>
```

---

## 🛒 **Cart APIs**

### 1. Lấy giỏ hàng
```http
GET /cart
Authorization: Bearer <token>
```

### 2. Thêm sản phẩm vào giỏ hàng
```http
POST /cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": 1,
  "quantity": 2
}
```

### 3. Cập nhật số lượng sản phẩm trong giỏ hàng
```http
PUT /cart/item/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

### 4. Xóa sản phẩm khỏi giỏ hàng
```http
DELETE /cart/item/:itemId
Authorization: Bearer <token>
```

### 5. Xóa toàn bộ giỏ hàng
```http
DELETE /cart/clear
Authorization: Bearer <token>
```

### 6. Chọn/bỏ chọn sản phẩm
```http
PUT /cart/item/:itemId/select
Authorization: Bearer <token>
```

### 7. Chọn/bỏ chọn tất cả sản phẩm
```http
PUT /cart/select-all
Authorization: Bearer <token>
Content-Type: application/json

{
  "selected": true
}
```

### 8. Lấy danh sách sản phẩm đã chọn
```http
GET /cart/selected
Authorization: Bearer <token>
```

---

## 📦 **Order APIs**

### 1. Lấy danh sách đơn hàng
```http
GET /orders?page=1&limit=10&status=delivered
Authorization: Bearer <token>
```

### 2. Lấy thông tin đơn hàng theo ID
```http
GET /orders/:id
Authorization: Bearer <token>
```

### 3. Tạo đơn hàng mới
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "0123456789",
  "shippingAddress": "123 Đường ABC, Phường 1, TP.HCM",
  "notes": "Giao hàng trong giờ hành chính",
  "paymentMethod": "cod",
  "subtotal": 1000000,
  "shippingFee": 30000,
  "taxAmount": 0,
  "totalAmount": 1030000,
  "items": [
    {
      "productId": 1,
      "productName": "Áo thun nữ",
      "productPrice": 150000,
      "quantity": 2
    }
  ]
}
```

### 4. Cập nhật đơn hàng (Admin only)
```http
PATCH /orders/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "shipping",
  "paymentStatus": "paid"
}
```

### 5. Hủy đơn hàng
```http
POST /orders/:id/cancel
Authorization: Bearer <token>
```

### 6. Xóa đơn hàng (Admin only)
```http
DELETE /orders/:id
Authorization: Bearer <admin_token>
```

---

## ⭐ **Review APIs**

### 1. Lấy danh sách đánh giá
```http
GET /reviews?page=1&limit=10&productId=1&rating=5
Authorization: Bearer <token>
```

### 2. Lấy thông tin đánh giá theo ID
```http
GET /reviews/:id
Authorization: Bearer <token>
```

### 3. Tạo đánh giá mới
```http
POST /reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": 1,
  "orderId": 1,
  "rating": 5,
  "title": "Sản phẩm rất tốt",
  "comment": "Chất lượng sản phẩm rất tốt, giao hàng nhanh",
  "images": ["/images/review1.jpg", "/images/review2.jpg"]
}
```

### 4. Cập nhật đánh giá
```http
PATCH /reviews/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Tiêu đề mới",
  "comment": "Bình luận mới"
}
```

### 5. Xóa đánh giá
```http
DELETE /reviews/:id
Authorization: Bearer <token>
```

### 6. Đánh dấu đánh giá hữu ích
```http
POST /reviews/:id/helpful
Authorization: Bearer <token>
```

### 7. Lấy đánh giá theo sản phẩm
```http
GET /reviews/product/:productId?page=1&limit=10
Authorization: Bearer <token>
```

---

## 📊 **Response Format**

### Success Response
```json
{
  "success": true,
  "message": "Thành công",
  "data": {
    // Dữ liệu trả về
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Lỗi xảy ra",
  "error": "Error details",
  "statusCode": 400
}
```

### Pagination Response
```json
{
  "success": true,
  "message": "Lấy danh sách thành công",
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

---

## 🔒 **Authentication Headers**

Tất cả API yêu cầu authentication (trừ login, register, public endpoints) cần header:

```http
Authorization: Bearer <your_jwt_token>
```

---

## 📝 **Query Parameters**

### Products
- `page`: Số trang (default: 1)
- `limit`: Số items per page (default: 10)
- `categoryId`: Lọc theo category
- `search`: Tìm kiếm theo tên
- `minPrice`: Giá tối thiểu
- `maxPrice`: Giá tối đa

### Orders
- `page`: Số trang (default: 1)
- `limit`: Số items per page (default: 10)
- `status`: Lọc theo trạng thái (pending, confirmed, shipping, delivered, cancelled)

### Reviews
- `page`: Số trang (default: 1)
- `limit`: Số items per page (default: 10)
- `productId`: Lọc theo sản phẩm
- `rating`: Lọc theo điểm đánh giá (1-5)

---

## 🎯 **Test Data Available**

### Users
- **Admin:** `admin@admin.com` / `password`
- **User 1:** `user@user.com` / `password`
- **User 2:** `jane@example.com` / `password`

### Categories
- **Nữ** (17 products)
- **Nam** (16 products)  
- **Trẻ em** (17 products)

### Products
- **Total:** 50 products
- **With images:** 17 products
- **Bestsellers:** 3 products

### Orders
- **Total:** 5 orders
- **Statuses:** delivered (2), shipping (1), pending (1), cancelled (1)

### Reviews
- **Total:** 12 reviews
- **Ratings:** 4-5 stars
- **With images:** 3 reviews
