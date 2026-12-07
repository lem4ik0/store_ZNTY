import { IsNotEmpty, IsString, IsEnum, MaxLength, Min, Max } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateReviewDto {
@ApiProperty({
    description: "Description of review",
    maxLength: 500
})
    @IsNotEmpty()
    @IsString()
    @MaxLength(500)
    description: string;

    @ApiProperty({
    description: "Rating for the review",
})
    
    @IsNotEmpty()
    @Min(1)
    @Max(5)
     rating: number;
}