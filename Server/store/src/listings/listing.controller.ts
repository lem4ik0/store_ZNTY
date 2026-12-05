import { Controller, HttpCode, HttpStatus, Param, Post, UseGuards, ParseFilePipe, FileTypeValidator, UploadedFiles, Req, Body, UseInterceptors, Patch, Get } from '@nestjs/common';
import { ListingService } from './listing.service.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import type {AuthenticatedRequest} from '../profile/profile.controller.js'
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js'; 
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiOperation } from '@nestjs/swagger';
import { ChangeListingDto } from './dto/change-listing.dto.js';

@Controller('listings')
export class ListingController {
  constructor(private readonly listingService: ListingService) {}


  @ApiOperation({
    summary:"Create Listing",
    description:"Create a new listing for sale"
  })
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('images-listing',10,{limits:{fileSize:5*1024*1024}}))
  createListing(@Req() req: AuthenticatedRequest, @Body() dto: CreateListingDto, @UploadedFiles(new ParseFilePipe({
    validators: [
      new FileTypeValidator({
         fileType: /^image\/(jpeg|png|webp)$/,
      })
    ]
  })) files: Express.Multer.File[]) {
return this.listingService.createListing(req.user.email, dto, files.map(file => file.buffer));
  }


@ApiOperation({
    summary:"Change Listing",
    description:"Update existing listing information"
  })
  @Patch('change/:listingId')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images-listing',10,{limits:{fileSize:5*1024*1024}}))
  changeListing(@Req() req: AuthenticatedRequest, @Body() dto: ChangeListingDto, @UploadedFiles(new ParseFilePipe({
    fileIsRequired:false,
    validators: [
      new FileTypeValidator({
          fileType: /^image\/(jpeg|png|webp)$/,
      })]
  })) @Param('listingId') listingId: number,files?: Express.Multer.File[]) {
    return this.listingService.changeListing(listingId,req.user.email,dto,files?.map(file => file.buffer))
}

// @Get()
// @UseGuards(JwtAuthGuard)
// getAllListings(@Req() req: AuthenticatedRequest) {
//   return this.listingService.getAllListings(req.user.email);
// }

@ApiOperation({
    summary:"Get Listing",
    description:"Get listing information by ID"
  })
@Get('listings/:listingId')
@UseGuards(JwtAuthGuard)
getListing(@Param('listingId') listingId: number, @Req() req: AuthenticatedRequest) {
  return this.listingService.getListingById(listingId, req.user.email);
}


}
