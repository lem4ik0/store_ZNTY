import { IsNotEmpty, IsNumber, IsString, IsOptional } from "class-validator"

export class CreateListingDto {
    @IsNotEmpty()
    @IsString()
    title:string


    @IsNotEmpty()
    @IsNumber()
    price:number


    @IsOptional()
    @IsNotEmpty()
    @IsString()
    description?:string


    @IsNotEmpty()
    @IsString()
    city:string


    @IsNotEmpty()
    @IsString()
    categorySlug:string

}