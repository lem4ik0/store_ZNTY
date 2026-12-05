import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum } from "class-validator"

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

}