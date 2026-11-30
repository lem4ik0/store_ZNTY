import { FileInterceptor } from '@nestjs/platform-express';
import { Controller, UseGuards, Body, Get, Post, Req, HttpCode, HttpStatus, UseInterceptors, UploadedFile, BadRequestException, ParseFilePipe, FileTypeValidator } from '@nestjs/common';
import { ProfileService } from './profile.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard.js';
import type { Request } from 'express';

type AuthenticatedRequest = Request & {
  user: { email: string };
};

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get(':id')
  getProfile(@Body() id: string) {
    return this.profileService.getProfile(Number(id));
  }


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
}
