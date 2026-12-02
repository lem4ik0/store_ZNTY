import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum } from "class-validator"
import { Category } from "../../Database/generated/prisma/enums.js"

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    title:string


    @IsNotEmpty()
    @IsNumber()
    price:number


    @IsOptional()
    @IsEnum(Category)
    Category?: Category

    
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    description?:string

}