import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { CreateProductDto, UpdateProductDto, QueryProductDto } from './dto';
import { CategoriesService } from '../categories/categories.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(ProductImage)
    private productImageRepository: Repository<ProductImage>,
    private categoriesService: CategoriesService,
  ) {}

  // Tạo product mới
  async create(createProductDto: CreateProductDto) {
    // Verify category exists
    await this.categoriesService.findOne(createProductDto.categoryId);

    // Tách images ra khỏi DTO
    const { images, ...productData } = createProductDto;

    const product = this.productsRepository.create({
      ...productData,
      stockQuantity: createProductDto.stockQuantity || 0,
    });

    const savedProduct = await this.productsRepository.save(product);

    // Xử lý images nếu có
    if (images && images.length > 0) {
      const productImages = images.map((imageUrl, index) => 
        this.productImageRepository.create({
          productId: savedProduct.id,
          imageUrl,
          isMain: index === 0,
          sortOrder: index + 1
        })
      );
      await this.productImageRepository.save(productImages);
    }

    // Return product WITH category loaded
    const productWithRelations = await this.productsRepository.findOne({
      where: { id: savedProduct.id },
      relations: ['category', 'images'], // load category and images relations
    });

    return this.formatProduct(productWithRelations!);
  }

  // Lấy products với pagination và filters
  async findAll(queryDto: QueryProductDto) {
    const {
      page = 1,
      limit = 10,
      categoryId,
      search,
      minPrice,
      maxPrice,
    } = queryDto;
    const queryBuilder = this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .orderBy('product.createdAt', 'DESC');

    // Filter by category
    if (categoryId) {
      queryBuilder.andWhere('product.categoryId = :categoryId', { categoryId });
    }

    // Search by name or description
    if (search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Filter by price range
    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    // Pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [products, total] = await queryBuilder.getManyAndCount();

    // Format products
    const formattedProducts = products.map(product => this.formatProduct(product));

    return {
      data: formattedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Lấy product theo ID
  async findOne(id: number) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['category', 'images'],
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    return this.formatProduct(product);
  }

  // Cập nhật product
  async update(
    id: number,
    updateProductDto: any, // Tạm thời dùng any để test
  ) {
    try {
      console.log('🔄 Bắt đầu cập nhật product:', id, updateProductDto);
      
      const product = await this.productsRepository.findOne({
        where: { id },
        relations: ['category', 'images'],
      });

      if (!product) {
        throw new NotFoundException('Không tìm thấy sản phẩm');
      }

      // Verify new category exists if categoryId is being updated
      if (
        updateProductDto.categoryId &&
        updateProductDto.categoryId !== product.categoryId
      ) {
        await this.categoriesService.findOne(updateProductDto.categoryId);
      }

      // Xử lý cập nhật images nếu có
      if (updateProductDto.images) {
        console.log('🔄 Cập nhật images:', updateProductDto.images);
        // Xóa ảnh cũ
        await this.productImageRepository.delete({ productId: id });
        
        // Thêm ảnh mới
        const newImages = updateProductDto.images.map((imageUrl, index) => 
          this.productImageRepository.create({
            productId: id,
            imageUrl,
            isMain: index === 0,
            sortOrder: index + 1
          })
        );
        await this.productImageRepository.save(newImages);
        console.log('✅ Đã lưu images mới');
      }

      // Cập nhật các field khác (loại bỏ images khỏi updateProductDto)
      const { images, ...updateData } = updateProductDto;
      Object.assign(product, updateData);
      const updatedProduct = await this.productsRepository.save(product);
      console.log('✅ Đã cập nhật product');
      
      // Load lại với relations
      const productWithRelations = await this.productsRepository.findOne({
        where: { id },
        relations: ['category', 'images'],
      });
      
      return this.formatProduct(productWithRelations!);
    } catch (error) {
      console.error('❌ Lỗi trong update:', error);
      throw error;
    }
  }

  // Xóa product
  async remove(id: number): Promise<void> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['category', 'images'],
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    await this.productsRepository.remove(product);
  }

  // Get products by category
  async findByCategory(categoryId: number) {
    // Verify category exists
    await this.categoriesService.findOne(categoryId);

    const products = await this.productsRepository.find({
      where: { categoryId },
      relations: ['category', 'images'],
      order: { createdAt: 'DESC' },
    });

    return products.map(product => this.formatProduct(product));
  }

  // Cập nhật stock quantity của product
  async updateStockQuantity(productId: number, quantityChange: number) {
    const product = await this.productsRepository.findOne({
      where: { id: productId }
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    const newStockQuantity = product.stockQuantity + quantityChange;
    
    if (newStockQuantity < 0) {
      throw new Error('Số lượng tồn kho không đủ');
    }

    await this.productsRepository.update(productId, {
      stockQuantity: newStockQuantity
    });

    return {
      productId,
      oldStock: product.stockQuantity,
      newStock: newStockQuantity,
      change: quantityChange
    };
  }

  // Giảm stock quantity (dùng khi tạo order)
  async decreaseStockQuantity(productId: number, quantity: number) {
    return this.updateStockQuantity(productId, -quantity);
  }

  // Tăng stock quantity (dùng khi hủy order)
  async increaseStockQuantity(productId: number, quantity: number) {
    return this.updateStockQuantity(productId, quantity);
  }

  // Format product data
  private formatProduct(product: any) {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      comparePrice: product.comparePrice,
      categoryId: product.categoryId,
      subCategory: product.subCategory,
      sizes: product.sizes,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviewsCount: product.reviewsCount,
      isBestseller: product.isBestseller,
      brand: product.brand,
      isActive: product.isActive,
      category: product.category ? {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
        description: product.category.description,
        image: product.category.image,
        productCount: product.category.productCount,
        isActive: product.category.isActive,
        createdAt: product.category.createdAt,
        updatedAt: product.category.updatedAt
      } : null,
      images: product.images ? product.images.map((img: any) => img.imageUrl) : [],
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    };
  }
}
