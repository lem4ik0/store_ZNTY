import { Controller, Param, Req, Body, HttpCode, Post, HttpStatus, Patch, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import type {AuthenticatedRequest} from '../profile/profile.controller.js'
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import type { CreateReviewDto } from './dto/create-review.dto.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post(':listingId')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  createReview(@Param('listingId') listingId: string, @Req() req: AuthenticatedRequest, @Body() dto: CreateReviewDto) {
    return this.reviewsService.createReview(Number(listingId), req.user.email, dto);
  }

  @Patch(':reviewId')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  changeReview(@Param('reviewId') reviewId: string, @Req() req: AuthenticatedRequest, @Body() dto: CreateReviewDto) {
    return this.reviewsService.changeReview(Number(reviewId), req.user.email, dto);
  }
}
