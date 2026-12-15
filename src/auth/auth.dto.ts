import { IsEmail, IsString, Length, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class LoginDto {
    @ApiProperty()
    @IsEmail()
    correo: string;
    @ApiProperty()
    @IsString()
    @Length(1, 72)
    clave: string;
    @ApiProperty({ enum: ['cliente', 'personal'] })
    @IsIn(['cliente', 'personal'])
    acceso: string;
}
export class RegistroDto {
    @ApiProperty()
    @IsString()
    @Length(2, 100)
    nombre: string;
    @ApiProperty()
    @IsEmail()
    correo: string;
    @ApiProperty()
    @IsString()
    @Length(8, 72)
    clave: string;
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @Length(0, 30)
    telefono?: string;
}
export class RecuperarDto {
    @ApiProperty()
    @IsEmail()
    correo: string;
}
export class RestablecerDto extends RecuperarDto {
    @ApiProperty()
    @IsString()
    @Length(6, 6)
    codigo: string;
    @ApiProperty()
    @IsString()
    @Length(8, 72)
    clave: string;
}
