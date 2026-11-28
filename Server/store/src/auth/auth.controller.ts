import { Controller, HttpCode, HttpStatus, Post, Body, Res, Req, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegistrationDto } from './dto/registration.dto.js';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto.js';
import { ApiOperation, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtAuthGuard } from './guards/jwt.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  @ApiOperation({
    summary:'Register request',
    description:'Create new account'
  })
  @Post('registration')
  @HttpCode(HttpStatus.CREATED)
   async registration(@Res({passthrough:true}) res:Response,@Body()dto:RegistrationDto){
    return await this.authService.registration(res,dto)
  }

@ApiOperation({
    summary:'Login request',
    description:'Login to your account'
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Res({passthrough:true})res:Response,@Body()dto:LoginDto){
    return await this.authService.login(res,dto)
}
@ApiOperation({
    summary:'Refresh token request',
    description:'Update tokens and return access token'
  })
@Post('refresh')
@HttpCode(HttpStatus.OK)
async refresh(@Req()req:Request,@Res({passthrough:true})res:Response){
  return await this.authService.refresh(req,res)
}

@ApiOperation({
    summary:'Logout request',
    description:'Delete refresh token'
  })
@Post('logout')
@HttpCode(HttpStatus.OK)
async logout(@Res({passthrough:true})res:Response){
return await this.authService.logout(res)
}

@ApiOperation({
  summary:'Test request',
  description:'Test guard'
})
@Get('tokenValid')
@UseGuards(JwtAuthGuard)
testValidToken(){
return {message: 'Token is valid'} 
}
}
