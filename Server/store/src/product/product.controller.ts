import { Controller, HttpCode, HttpStatus, Post, UseGuards, ParseFilePipe, FileTypeValidator, UploadedFiles, Req, Body, UseInterceptors } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import type {AuthenticatedRequest} from '../profile/profile.controller.js'
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js'; 
import { FilesInterceptor } from '@nestjs/platform-express';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('images-product',10,{limits:{fileSize:5*1024*1024}}))
  createProduct(@Req() req: AuthenticatedRequest, @Body() dto: CreateProductDto, @UploadedFiles(new ParseFilePipe({
    validators: [
      new FileTypeValidator({
         fileType: /^image\/(jpeg|png|webp)$/,
      })
    ]
  })) files: Express.Multer.File[]) {
return this.productService.createProduct(req.user.email, dto, files.map(file => file.buffer));
  }
}
