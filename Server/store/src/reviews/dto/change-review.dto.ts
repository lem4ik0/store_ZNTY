import { IsNotEmpty, IsString, IsEnum, MaxLength, IsOptional, Min, Max } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class ChangeReviewDto {
@ApiProperty({
    description: "Description of review",
    maxLength: 500
})
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @MaxLength(500)
    description: string;

    @ApiProperty({
    description: "Rating for the review",
})
    @IsOptional()
    @IsNotEmpty()
    @Min(1)
    @Max(5)
     rating: number
}