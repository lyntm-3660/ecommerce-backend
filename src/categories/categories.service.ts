import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  // Tạo category mới
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // Kiểm tra tên catetory đã tồn tại chưa
    const existingCategory = await this.categoriesRepository.findOne({
      where: { name: createCategoryDto.name },
    });

    if (existingCategory) {
      throw new ConflictException('Tên danh mục đã tồn tại');
    }

    // Tự động tạo slug nếu không có
    const slug = createCategoryDto.slug || this.generateSlug(createCategoryDto.name);

    const category = this.categoriesRepository.create({
      ...createCategoryDto,
      slug,
    });
    return await this.categoriesRepository.save(category);
  }

  // Tạo slug từ tên
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Loại bỏ dấu
      .replace(/[^a-z0-9\s-]/g, '') // Chỉ giữ chữ, số, space, dấu gạch
      .replace(/\s+/g, '-') // Thay space bằng dấu gạch
      .replace(/-+/g, '-') // Loại bỏ dấu gạch trùng lặp
      .trim();
  }

  //Lấy tất cả categories
  async findAll(): Promise<Category[]> {
    return await this.categoriesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  // Lấy category theo ID
  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }

    return category;
  }

  //Cập nhật category
  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(id);

    //Kiểm tra tên mới đã tồn tại chưa
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.categoriesRepository.findOne({
        where: { name: updateCategoryDto.name },
      });

      if (existingCategory) {
        throw new ConflictException('Tên danh mục đã tồn tại');
      }
    }

    // Cập nhật category
    Object.assign(category, updateCategoryDto);
    return await this.categoriesRepository.save(category);
  }

  // Xóa category
  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    // TODO: Check if category has products (sẽ implement sau)
    // if (category.products && category.products.length > 0) {
    //   throw new ConflictException('Không thể xóa danh mục đang có sản phẩm');
    // }

    await this.categoriesRepository.remove(category);
  }
}
