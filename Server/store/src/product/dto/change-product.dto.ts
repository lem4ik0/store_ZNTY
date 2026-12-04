import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum } from "class-validator"
import { Category } from "../../Database/generated/prisma/enums.js"

export class ChangeProductDto {
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    title:string

    @IsOptional()
    @IsNotEmpty()
    @IsNumber()
    price:number

    @IsOptional()
    @IsOptional()
    @IsEnum(Category)
    Category?: Category
    
    @IsOptional()
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    description?:string

}