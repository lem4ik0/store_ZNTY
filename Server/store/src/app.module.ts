import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { ProfileModule } from './profile/profile.module.js';
import { ProductModule } from './product/product.module.js';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal:true,
      envFilePath:'src/Database/.env'
    }),
    AuthModule, PrismaModule, ProfileModule, ProductModule],
  providers: [],
})
export class AppModule {}
