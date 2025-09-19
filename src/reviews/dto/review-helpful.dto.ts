import { IsBoolean } from 'class-validator';

export class ReviewHelpfulDto {
  @IsBoolean()
  isHelpful: boolean;
}
