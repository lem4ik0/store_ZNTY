import { PrismaService } from '../prisma/prisma.service.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { ChangeDesc } from './dto/change.dto.js';


@Injectable()
export class ProfileService {
    constructor(
        private readonly prismaService: PrismaService,
        configService: ConfigService,
    ) {
        cloudinary.config({
            cloud_name: configService.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
            api_key: configService.getOrThrow<string>('CLOUDINARY_API_KEY'),
            api_secret: configService.getOrThrow<string>('CLOUDINARY_API_SECRET'),
        });
    }

    async getProfile(id: number) {
        const user = await this.prismaService.user.findUnique({
            where: {
                id,
            },
            select: {
                email: true,
                username: true,
                role: true,
                avatar: true,
                city:true,
                description:true,
                rating:true,
            },
        });
        if (!user) {
            throw new NotFoundException('User not found')
        }

        return user
    }


    async uploadAvatar(userEmail:string, buffer: Buffer){
        const avatarUrl = await new Promise<string>((resolve, reject) =>{
            const stream = cloudinary.uploader.upload_stream(
                {folder: 'users_avatars', resource_type: 'image'},
                (error,result) => {
                    if(error){
                        return reject(error)
                    }
                    if(!result){
                        return reject(new Error('Empty file'))
                    }
                    resolve(result.secure_url)
                }
            )
            stream.end(buffer)
        })
        return this.prismaService.user.update({
            where:{
              email:userEmail  
            },
            data:{
                avatar:avatarUrl
            },
            select:{
                avatar:true,
            }
        })
    }


    async changeDesc(userEmail:string, dto:ChangeDesc){

            const user = await this.prismaService.user.findUnique({
                where:{
                    username:dto.username,
                },
            })
            if(user){
                throw new NotFoundException('Username already exists')
            }

        return await this.prismaService.user.update({
            where:{
                email:userEmail,
            },
            data: dto,
            
            select:{
                username:true,
                city:true,
                description:true,
            }
        })
    }



}
