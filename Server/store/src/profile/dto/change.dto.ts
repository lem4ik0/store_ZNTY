import { IsString, ValidateIf,  } from "class-validator";

export class ChangeDesc{
   
    @ValidateIf((_object,value) => value !==undefined)
    @IsString()
    username?:string

    @ValidateIf((_object,value) => value !==undefined)
    @IsString()
    city?:string
    
    
    @ValidateIf((_object,value) => value !==undefined)
    @IsString()
    description?:string

}