import { Module } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { ProductController } from './product.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';


@Module({
  imports:[PrismaModule,AuthModule],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
