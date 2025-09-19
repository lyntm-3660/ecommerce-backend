import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { ReviewHelpful } from './entities/review-helpful.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(ReviewHelpful)
    private reviewHelpfulRepository: Repository<ReviewHelpful>,
  ) {}

  async create(userId: number, createReviewDto: CreateReviewDto) {
    const review = this.reviewRepository.create({
      ...createReviewDto,
      userId,
      isVerified: true,
      isActive: true,
    });

    return await this.reviewRepository.save(review);
  }

  async findAll(options: {
    page: number;
    limit: number;
    productId?: number;
    rating?: number;
  }) {
    const { page, limit, productId, rating } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.reviewRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .leftJoinAndSelect('review.product', 'product')
      .leftJoinAndSelect('review.helpfulVotes', 'helpfulVotes')
      .where('review.isActive = :isActive', { isActive: true })
      .orderBy('review.created_at', 'DESC');

    if (productId) {
      queryBuilder.andWhere('review.productId = :productId', { productId });
    }

    if (rating) {
      queryBuilder.andWhere('review.rating = :rating', { rating });
    }

    const [reviews, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const review = await this.reviewRepository.findOne({
      where: { id, isActive: true },
      relations: ['user', 'product', 'helpfulVotes'],
    });

    if (!review) {
      throw new NotFoundException('Đánh giá không tồn tại');
    }

    return review;
  }

  async update(id: number, userId: number, updateReviewDto: UpdateReviewDto) {
    const review = await this.reviewRepository.findOne({
      where: { id, userId },
    });

    if (!review) {
      throw new NotFoundException('Đánh giá không tồn tại');
    }

    await this.reviewRepository.update(id, updateReviewDto);
    return this.findOne(id);
  }

  async remove(id: number, userId: number) {
    const review = await this.reviewRepository.findOne({
      where: { id, userId },
    });

    if (!review) {
      throw new NotFoundException('Đánh giá không tồn tại');
    }

    // Soft delete
    await this.reviewRepository.update(id, { isActive: false });
  }

  async toggleHelpful(reviewId: number, userId: number) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId, isActive: true },
    });

    if (!review) {
      throw new NotFoundException('Đánh giá không tồn tại');
    }

    // Check if user already voted
    const existingVote = await this.reviewHelpfulRepository.findOne({
      where: { reviewId, userId },
    });

    if (existingVote) {
      // Toggle vote
      const newIsHelpful = !existingVote.isHelpful;
      await this.reviewHelpfulRepository.update(existingVote.id, {
        isHelpful: newIsHelpful,
      });
      return { isHelpful: newIsHelpful };
    } else {
      // Create new vote
      const vote = this.reviewHelpfulRepository.create({
        reviewId,
        userId,
        isHelpful: true,
      });
      await this.reviewHelpfulRepository.save(vote);
      return { isHelpful: true };
    }
  }

  async findByProduct(productId: number, options: { page: number; limit: number }) {
    return this.findAll({
      ...options,
      productId,
    });
  }
}
