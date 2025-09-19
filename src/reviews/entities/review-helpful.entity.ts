import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Review } from './review.entity';
import { User } from '../../users/entities/user.entity';

@Entity('review_helpful')
export class ReviewHelpful {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reviewId: number;

  @Column()
  userId: number;

  @Column()
  isHelpful: boolean;

  @ManyToOne(() => Review, review => review.helpfulVotes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reviewId' })
  review: Review;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

// Add unique constraint
@Unique(['userId', 'reviewId'])
export class ReviewHelpfulUnique {}
