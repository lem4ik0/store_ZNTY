import { IsNotEmpty, IsNumber, IsString, IsOptional, IsEnum } from "class-validator"


export class ChangeListingDto {
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    title:string

    @IsOptional()
    @IsNotEmpty()
    @IsNumber()
    price:number

    
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    description?:string


    @IsOptional()
    @IsNotEmpty()
    @IsString()
    city?:string

    

}