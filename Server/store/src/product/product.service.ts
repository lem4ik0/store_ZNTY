import { PrismaService } from './../prisma/prisma.service.js';
import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ChangeProductDto } from './dto/change-product.dto.js';
import { v2 as cloudinary } from 'cloudinary';


@Injectable()
export class ProductService {
    constructor(private readonly prismaService:PrismaService){}

    private async uploadImage(buffer:Buffer):Promise<string> {
        return new Promise<string>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {folder: 'products_images', resource_type: 'image'},
                (error,result) => {
                    if (error) {
                        return reject(error);
                    }
                    if (!result) {
                        return reject(new Error('Empty file'));
                    } 
                    resolve(result.secure_url);
                }
            );
            stream.end(buffer);
        })
    }

    async createProduct(userEmail:string, dto:CreateProductDto, files:Buffer[]){
        const imagesUrls = await Promise.all(
            files.map(file => this.uploadImage(file))
        );

        

        return this.prismaService.product.create({
            data: {
                ...dto,
                images: imagesUrls,
                user: {
                    connect: {
                        email: userEmail
                    }
                }
            },
            select:{
                title:true,
                price:true,
                Category:true,
                description:true,
                images:true,
            }
        });
    }

    async changeProduct(productId:number, userEmail:string, dto:ChangeProductDto, files?:Buffer[]){
        const newImages = files?.length ? await Promise.all(
            files.map(file => this.uploadImage(file))
        ) : [];

        const product = await this.prismaService.product.findUnique({
            where:{
                id: productId,
            },
        })

        if(!product){
            throw new Error('Product not found');
        }

        return this.prismaService.product.update({
            where:{
                id: productId,
            },
            data:{
                ...dto,
                images:[...product.images,...newImages],
            connect:{
                user:{
                    email: userEmail
                }
            }
        }
        
            
        })

    }
}
