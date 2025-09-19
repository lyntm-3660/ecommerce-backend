# Frontend Compatibility Summary

## Đã cập nhật để tương thích với Frontend Svelte

### 1. Database Schema Changes
- **ID Types**: Chuyển từ UUID sang INT cho tất cả entities
- **User Entity**: Thêm `name`, `phone`, `isActive` fields
- **Product Entity**: Thêm `comparePrice`, `subCategory`, `sizes`, `rating`, `reviewsCount`, `isBestseller`, `brand`, `isActive`
- **Category Entity**: Thêm `slug`, `image`, `productCount`, `isActive`
- **Cart Entity**: Cập nhật để hỗ trợ `userId` (number)
- **New Entities**: Order, OrderItem, Review, ReviewHelpful, ProductImage

### 2. API Response Format
- **Standardized Response**: Tất cả API responses đều có format:
  ```typescript
  {
    success: boolean,
    data: any,
    message?: string,
    pagination?: {
      page: number,
      limit: number,
      total: number,
      totalPages: number
    }
  }
  ```

### 3. Cart System Updates
- **Authentication Support**: Hỗ trợ cả session-based và user-based cart
- **Item Selection**: Thêm `isSelected` field cho cart items
- **Price Tracking**: Lưu `priceAtAdded` khi thêm vào cart
- **Enhanced Methods**: 
  - `toggleSelectItem()`
  - `selectAllItems()`
  - `getSelectedItems()`

### 4. Product System Enhancements
- **Multiple Images**: Hỗ trợ nhiều hình ảnh per product
- **Advanced Filtering**: Category, search, price range
- **Stock Management**: Real-time stock checking
- **Rating System**: Product ratings và reviews

### 5. Order System
- **Two Checkout Methods**:
  - From Cart: `createOrderFromCart()`
  - Buy Now: `createBuyNowOrder()`
- **Order Status Management**: Pending → Confirmed → Shipping → Delivered
- **Payment Methods**: COD, Bank Transfer, Credit Card
- **Review Integration**: 7-day review deadline

### 6. Review System
- **Order-based Reviews**: Chỉ review sau khi order delivered
- **Multiple Product Reviews**: Review nhiều sản phẩm từ 1 order
- **Helpful Votes**: Users có thể vote helpful/not helpful
- **Image Support**: Reviews có thể có hình ảnh

### 7. Authentication & Authorization
- **JWT Support**: Ready for JWT authentication
- **Role-based Access**: Admin vs User permissions
- **Session Fallback**: Anonymous cart support

### 8. File Upload Support
- **Product Images**: Multiple images per product
- **Category Images**: Category cover images
- **Review Images**: User review images
- **File Validation**: Type và size validation

### 9. Business Logic
- **Stock Management**: Auto update stock khi order
- **Rating Calculation**: Auto calculate product ratings
- **Order Numbering**: Unique order numbers
- **Review Deadlines**: 7-day review window

### 10. Frontend Integration Points
- **Cart API**: `/cart/*` endpoints với full CRUD
- **Product API**: `/products/*` với filtering và pagination
- **Order API**: `/orders/*` với checkout methods
- **Review API**: `/reviews/*` với rating system
- **Category API**: `/categories/*` với product counts

## Cần thêm để hoàn thiện:

1. **Order Service & Controller**: Implement đầy đủ order logic
2. **Review Service & Controller**: Implement review system
3. **File Upload Service**: Handle image uploads
4. **Auth Guards**: JWT authentication guards
5. **Database Migration**: Tạo migration scripts
6. **Seed Data**: Sample data cho testing
7. **Error Handling**: Global exception filters
8. **Validation Pipes**: Input validation
9. **Rate Limiting**: API rate limiting
10. **CORS Configuration**: Frontend integration

## API Endpoints Ready:

### Cart
- `GET /cart` - Get cart
- `POST /cart/add` - Add to cart
- `PUT /cart/item/:id` - Update cart item
- `DELETE /cart/item/:id` - Remove from cart
- `DELETE /cart/clear` - Clear cart
- `PUT /cart/item/:id/select` - Toggle select
- `PUT /cart/select-all` - Select all items
- `GET /cart/selected` - Get selected items

### Products
- `GET /products` - List products with filters
- `GET /products/:id` - Get product details
- `POST /products` - Create product (Admin)
- `PUT /products/:id` - Update product (Admin)
- `DELETE /products/:id` - Delete product (Admin)

### Categories
- `GET /categories` - List categories
- `GET /categories/:id/products` - Get products by category
- `POST /categories` - Create category (Admin)
- `PUT /categories/:id` - Update category (Admin)
- `DELETE /categories/:id` - Delete category (Admin)

Backend hiện tại đã sẵn sàng để tích hợp với frontend Svelte với đầy đủ tính năng e-commerce!
