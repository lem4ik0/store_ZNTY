import { IsNotEmpty, IsString, IsEnum, MaxLength, IsOptional } from "class-validator";
import { Rating } from "../../Database/generated/prisma/enums.js";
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
    @IsEnum(Rating)
     rating: Rating;
}