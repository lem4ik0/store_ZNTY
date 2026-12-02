import { FileInterceptor } from '@nestjs/platform-express';
import { Controller, UseGuards, Body, Get, Post, Patch, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile, BadRequestException, ParseFilePipe, FileTypeValidator, Param, Global } from '@nestjs/common';
import { ProfileService } from './profile.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import type { Request } from 'express';
import { ChangeDesc } from './dto/change.dto.js';
import { ApiOperation } from '@nestjs/swagger';



export type AuthenticatedRequest = Request & {
  user: { email: string };
};

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @ApiOperation({
    summary:"GetProfile by id",
    description:"Get data about profile"
  })
  @Get(':id')
  getProfile(@Param('id') id: string) {
    return this.profileService.getProfile(Number(id));
  }

  @ApiOperation({
    summary:"Update Avatar",
  })
  @Post('update-avatar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar',{
    limits: { fileSize: 5 * 1024 * 1024 }
  }))
  uploadAvatar(@Req() req: AuthenticatedRequest, @UploadedFile(new ParseFilePipe({
    validators: [
      new FileTypeValidator({
         fileType: /^image\/(jpeg|png|webp)$/,
      })
    ]
  })) file: Express.Multer.File) {
    if(!file){
      throw new BadRequestException('Avatar empty or broken')
    }
    return this.profileService.uploadAvatar(req.user.email,file.buffer)
  }


  @ApiOperation({
    summary:"Change description",
    description:"Change some information about your account"
  })
  @Patch('change-description')
  @UseGuards(JwtAuthGuard)
  changeDesc(@Req() req: AuthenticatedRequest, @Body() dto: ChangeDesc) {
    return this.profileService.changeDesc(req.user.email,dto)
  }
}
