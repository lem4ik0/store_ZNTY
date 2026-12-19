import { PrismaService } from '../prisma/prisma.service.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { ChangeListingDto } from './dto/change-listing.dto.js';
import { v2 as cloudinary } from 'cloudinary';
import { FiltersListingDto } from './dto/filters-listing.dto.js';


export enum ListingSort {
  price_asc = 'price_asc',
  price_desc = 'price_desc',
  newest = 'newest',
  oldest = 'oldest',
}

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

        const { title,price,description,city,categorySlug } = dto

        const category = await this.prismaService.category.findUnique({
            where: { slug: categorySlug },
            select: { id: true },
    })

        if (!category) {
        throw new NotFoundException('Category not found')
    }

        

        return this.prismaService.listing.create({
            data: {
                title,
                price,
                description,
                city,
                images: imagesUrls,
                user: {
                    connect: {
                        email: userEmail
                    }
                },
                categories:{
                    connect: {
                        slug: categorySlug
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


    async getAllListings(){
        return this.prismaService.listing.findMany()
    }


    async getListingsByFilter(filters:FiltersListingDto){
        const { q, slug, city, minPrice, maxPrice, attrs, sort='newest', page=1, limit=1 } = filters;
        const orderBy = sort === ListingSort.price_asc ? {price: 'asc' as const} :
        sort === ListingSort.price_desc ? {price:'desc' as const} :
        sort === ListingSort.oldest ? {createdAt: 'asc' as const} : 
        {createdAt: 'desc' as const}
        
        const attributeConditions = Object.entries(attrs ?? {}).map(([key,value]) => ({
            attributes: {
                path:[key],
                equals: value,
            }
        }))

        const category = await this.prismaService.category.findUnique({
            where:{
                slug,
            },
            select:{
                id:true,
                slug:true,
                name:true,
                attributes:true,
                unit:true,
                parents:true,
                childrens:true,
            }
        })


        const listings = await this.prismaService.listing.findMany({
            where:{
                ...(q && {
                    OR:[
                        {
                            title:{
                                contains:q,
                                mode:'insensitive'
                            },
                           
                        },
                        {
                             description:{
                                contains:q,
                                mode:'insensitive'
                            }
                        }
                    ]
                }),

                ...(slug && {
                    categories:{
                        some:{
                            slug,
                        }
                    }
                }),

                city,
                price:{
                    gte:minPrice,
                    lte:maxPrice
                },

                ...(attributeConditions.length > 0 && {
                    AND: attributeConditions,
                }),

                status:'active',


                        
            },
            orderBy,
            skip:(page-1)*limit,
            take:limit,
            select:{
                id:true,
                title:true,
                price:true,
                city:true,
                images:true,
                category:{
                    slug:true,
                },
                status:true,
                description:true,
                createdAt:true,
            }
            
        })
        
        const total = await this.prismaService.listing.count({
            where:{
                ...(q && {
                    OR:[
                        {
                            title:{
                                contains:q,
                                mode:'insensitive'
                            },
                           
                        },
                        {
                             description:{
                                contains:q,
                                mode:'insensitive'
                            }
                        }
                    ]
                }),

                ...(slug && {
                    categories:{
                        some:{
                            slug,
                        }
                    }
                }),

                city,
                price:{
                    gte:minPrice,
                    lte:maxPrice
                },

                ...(attributeConditions.length > 0 && {
                    AND: attributeConditions,
                }),

                status:'active',


                        
            },
            
        })


        return {
            items:listings,
            total,
            page,
            totalPages:Math.max(1,Math.ceil(total/limit)),
            categoryContext:{
                current:{
                    category
                }
            }
        }
        
    }
    


    async getListingById(listingId:number){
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
                User:{
                    select:{
                        username:true,
                        avatar:true,
                        city:true,
                        rating:true,
                        createdAt:true,
                    }
                }
            }
        })

        if(!listing){
            throw new Error('Listing not found');
        }

        

        return listing
          
    }
}

