import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './../prisma/prisma.service.js';
import type { CreateReviewDto } from './dto/create-review.dto.js';
import type { ChangeReviewDto } from './dto/change-review.dto.js';


@Injectable()
export class ReviewsService {
    constructor(private readonly prismaService:PrismaService ) {}

     createReview(productId: number, userEmail: string, dto: CreateReviewDto) {
        return this.prismaService.review.create({
            data:{
                 ...dto,
                product: { 
                    connect: { id: productId }
                 },
                  user: {
                    connect: { email: userEmail }
                },
            },
            select:{
                description:true,
                rating:true,
            }
            }
        )
    }

    async changeReview(reviewId: number, userEmail: string, dto: ChangeReviewDto) {

        const review = await this.prismaService.review.findUnique({
            where:{
                id: reviewId
            },
            select:{
                userId:true
            }
        })

        if(!review){
            throw new NotFoundException('Review not found')
        }

        const user = await this.prismaService.user.findUnique({
            where:{
                email: userEmail
            },
            select:{
                id:true
            }
        })

        if(!user || user.id !== review.userId){
            throw new ForbiddenException('You are not the owner of this review')
        }

        return this.prismaService.review.update({
            where:{
                id: reviewId
            },
            data:{...dto}
        })
    }
    }
