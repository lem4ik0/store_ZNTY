import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
export class RegistrationDto{
    @ApiProperty({
                description:'User nickname',
                example:'Player123',
                minLength:3,
                maxLength:20
        })
    @IsNotEmpty({message:"Username cannot be empty"})
    @IsString({message:"Username must be string type"})
    @MinLength(3,{message:"Username must be at least 3 characters"})
    @MaxLength(20,{message:"Username must be no longer than 20 characters"})
    username:string
 @ApiProperty({
                description:'User email',
                example:'test@gmail.com'
        })
     @IsNotEmpty({message:"Email cannot be empty"})
      @IsString({message:"Email must be string type"})
      @IsEmail({},{message:"Not correct form of email"})
    email:string
@ApiProperty({
                description:'User password',
                example:'password@#123',
                 minLength:5,
                maxLength:30
        })
    @IsNotEmpty({message:"Password cannot be empty"})
    @IsString({message:"Password must be string type"})
    @MinLength(5,{message:"Password must be at least 5 characters"})
    @MaxLength(30,{message:"Password must be no longer than 30 characters"})
    password:string

}