import { PrismaService } from '../prisma/prisma.service.js';
import { Injectable } from '@nestjs/common';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { ChangeListingDto } from './dto/change-listing.dto.js';
import { v2 as cloudinary } from 'cloudinary';


@Injectable()
export class ListingService {
    constructor(private readonly prismaService:PrismaService){}

    private async uploadImage(buffer:Buffer):Promise<string> {
        return new Promise<string>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {folder: 'listings_images', resource_type: 'image'},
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

    async createListing(userEmail:string, dto:CreateListingDto, files:Buffer[]){
        const imagesUrls = await Promise.all(
            files.map(file => this.uploadImage(file))
        );

        

        return this.prismaService.listing.create({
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
                categories:true,
                description:true,
                images:true,
            }
        });
    }

    async changeListing(listingId:number, userEmail:string, dto:ChangeListingDto, files?:Buffer[]){
        const newImages = files?.length ? await Promise.all(
            files.map(file => this.uploadImage(file))
        ) : [];

        const listing = await this.prismaService.listing.findUnique({
            where:{
                id: listingId,
            },
        })

        if(!listing){
            throw new Error('Listing not found');
        }

        return this.prismaService.listing.update({
            where:{
                id: listingId,
            },
            data:{
                ...dto,
                images:[...listing.images,...newImages],
            connect:{
                user:{
                    email: userEmail
                }
            }
        }
        
            
        })

    }


    async getListingById(listingId:number, userEmail:string){
        const listing = await this.prismaService.listing.findUnique({
            where:{
                id: listingId,
            },
            select:{
                id:true,
                title:true,
                price:true,
                description:true,
                images:true,
                city:true,
                status:true,
                userId:true,
                categories:true,
                reviews:true,
                createdAt:true,
                updatedAt:true,
            }
        })

        if(!listing){
            throw new Error('Listing not found');
        }

        const user = await this.prismaService.user.findUnique({
            where:{
                email: userEmail,
            },
            select:{
                id:true,
                username:true,
                avatar:true,
                city:true,
                rating:true,
                createdAt:true,
            }
        });

        if(!user){
            throw new Error('User not found');
        }

        return{
            ...listing,
            user
        };
    }
}
