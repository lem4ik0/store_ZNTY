import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js'
import { RegistrationDto } from './dto/registration.dto.js';
import { hash,verify } from 'argon2'
import { LoginDto } from './dto/login.dto.js';
import { ConfigService } from '@nestjs/config'
import { JwtPayload } from './interfaces/jwt.interface.js';
import { JwtService,JwtSignOptions } from '@nestjs/jwt';
import { Response,Request } from 'express';





@Injectable()
export class AuthService {
    private readonly JWT_SECRET: NonNullable<JwtSignOptions['expiresIn']>;
    private readonly JWT_ACCESS_TOKEN: NonNullable<JwtSignOptions['expiresIn']>;
    private readonly JWT_REFRESH_TOKEN: NonNullable<JwtSignOptions['expiresIn']>;

    constructor(private readonly prismaService:PrismaService,
        private readonly configService:ConfigService,
        private readonly jwtService:JwtService
    ){
        this.JWT_SECRET = this.configService.getOrThrow<NonNullable<JwtSignOptions['expiresIn']>>('JWT_SECRET')
        this.JWT_ACCESS_TOKEN = this.configService.getOrThrow<NonNullable<JwtSignOptions['expiresIn']>>('JWT_ACCESS_TOKEN')
        this.JWT_REFRESH_TOKEN = this.configService.getOrThrow<NonNullable<JwtSignOptions['expiresIn']>>('JWT_REFRESH_TOKEN')

    }
    
    async registration(res:Response,dto:RegistrationDto){
        const { username,email,password } = dto

        const existUser = await this.prismaService.user.findUnique({
            where:{
                email,
            }
        })

        if(existUser){
            throw new Error("User already exist")
        }

        const user = await this.prismaService.user.create({
            data:{
                username,
                email,
                password: await hash(password)
            },
        })

        return this.auth(res,user.id)
    }


    async login(res:Response,dto:LoginDto){
        const { email,password } = dto
        const user = await this.prismaService.user.findUnique({
            where:{
                email,
            },
            select:{
                id:true,
                password:true,
            }
        })

        if(!user){
            throw new NotFoundException("User not found")
        }

        const isValid = await verify(user.password,password)

        if(!isValid){
            throw new NotFoundException("User not found")
        }

        return this.auth(res,user.id)
    }
    
    async logout(res:Response){
        this.setCookie(res,'refreshToken',new Date(0))
    }


    async validate(payload:JwtPayload){
        const user = await this.prismaService.user.findUnique({
            where:{
                id:payload.id,
            },
            select:{
                username:true,
                email:true,
                role:true
            }
        })
        if(!user){
            throw new NotFoundException('User not found')
        }
        return user
    }


    private async auth(res:Response,id:number){
        const { accessToken,refreshToken } = await this.generateTokens(id)
        this.setCookie(res,refreshToken,new Date(Date.now()+ 1000 * 60 * 60 * 24 * 7))

        return accessToken
    }


    async refresh(req:Request,res:Response){
        const refreshToken = req.cookies['refreshToken']
        if(!refreshToken){
            throw new UnauthorizedException('Not valid RefreshToken')
        }

        const payload:JwtPayload = await this.jwtService.verifyAsync(refreshToken)
        if(payload){
            const user = await this.prismaService.user.findUnique({
                where:{
                    id:payload.id
                },
                select:{
                    id:true
                }
            })
            if(!user){
                throw new NotFoundException('User not found')
            }
            return this.auth(res, user.id)
        }


    }


    private generateTokens(id:number){
        const payload:JwtPayload = { id }
        const accessToken = this.jwtService.sign(payload, {
            expiresIn:this.JWT_ACCESS_TOKEN
        })

        const refreshToken = this.jwtService.sign(payload, {
            expiresIn:this.JWT_REFRESH_TOKEN
        })
        return {
            accessToken,
            refreshToken
    }
    }

    
    private setCookie(res:Response,value:string,expiresIn:Date){
        res.cookie('refreshToken',value,{
            httpOnly:true,
            expires:expiresIn
        })
    }
}
