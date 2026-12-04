import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { ProfileModule } from './profile/profile.module.js';
import { ProductModule } from './product/product.module.js';
import { ReviewsModule } from './reviews/reviews.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal:true,
      envFilePath:'src/Database/.env'
    }),
    AuthModule, PrismaModule, ProfileModule, ProductModule, ReviewsModule],
  providers: [],
})
export class AppModule {}
