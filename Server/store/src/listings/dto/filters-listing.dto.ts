import { IsOptional, IsString, IsNumber, IsEnum, Max, Min, IsObject, IsInt } from "class-validator";
import { Transform, Type } from 'class-transformer'
import { ListingSort } from "../listing.service.js";

export class FiltersListingDto{
    @IsOptional()
    @IsString()
    q?:string;

    @IsOptional()
    @IsString()
    slug?:string;

    @IsOptional()
    @IsString()
    city?:string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    minPrice?:number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Max(999999)
    maxPrice?:number;

    @IsOptional()
    @Transform((value) =>{
        if(typeof value !== 'string'){
            return value
        }

        try {
            return JSON.parse(value)
            
        } catch {
            return value
        }
    })
    @IsObject()
    attrs?:Record<string, string | number | boolean>;

    @IsOptional()
    @IsEnum(ListingSort)
    sort?:ListingSort;

    @IsOptional()
    @IsNumber()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    page?:number;
    
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @IsInt()
    @Min(1)
    @Max(30)
    limit?:number;
}