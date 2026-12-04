import { Controller, HttpCode, HttpStatus, Param, Post, UseGuards, ParseFilePipe, FileTypeValidator, UploadedFiles, Req, Body, UseInterceptors, Patch } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import type {AuthenticatedRequest} from '../profile/profile.controller.js'
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js'; 
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiOperation } from '@nestjs/swagger';
import { ChangeProductDto } from './dto/change-product.dto.js';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}


  @ApiOperation({
    summary:"Create Product",
    description:"Create new product for sell"
  })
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


@ApiOperation({
    summary:"Change Product",
    description:"Update existing product information"
  })
  @Patch('change/:productId')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images-product',10,{limits:{fileSize:5*1024*1024}}))
  changeProduct(@Req() req: AuthenticatedRequest, @Body() dto: ChangeProductDto, @UploadedFiles(new ParseFilePipe({
    fileIsRequired:false,
    validators: [
      new FileTypeValidator({
          fileType: /^image\/(jpeg|png|webp)$/,
      })]
  })) @Param('productId') productId: number,files?: Express.Multer.File[]) {
    return this.productService.changeProduct(productId,req.user.email,dto,files?.map(file => file.buffer))
}
}
