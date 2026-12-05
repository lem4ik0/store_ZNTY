import { Module } from '@nestjs/common';
import { ListingService } from './listing.service.js';
import { ListingController } from './listing.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';


@Module({
  imports:[PrismaModule,AuthModule],
  controllers: [ListingController],
  providers: [ListingService],
})
export class ListingModule {}
