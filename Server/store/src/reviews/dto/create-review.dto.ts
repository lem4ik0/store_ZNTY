import { IsNotEmpty, IsString, IsEnum, MaxLength } from "class-validator";
import { Rating } from "../../Database/generated/prisma/enums.js";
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
    @IsEnum(Rating)
     rating: Rating;
}