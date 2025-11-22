import { IsEmail, IsOptional, IsString, Length, IsNumber } from "class-validator";

export class UpdatePharmacyDTO {
  @IsOptional()
  @IsString()
  @Length(3, 100, { message: "O nome da farmácia deve ter entre 3 e 100 caracteres." })
  Name?: string;

  @IsOptional()
  @IsString()
  @Length(3, 100, { message: "O endereço deve ter entre 3 e 100 caracteres." })
  address?: string;

  @IsOptional()
  @IsNumber({}, { message: "O número deve ser um valor numérico." })
  number?: number;

  @IsOptional()
  @IsString()
  @Length(8, 8, { message: "O CEP deve ter 8 caracteres." })
  CEP?: string;

  @IsOptional()
  isPharmacy?: boolean;

  @IsOptional()
  @IsEmail({}, { message: "O email deve ser um email válido" })
  @Length(5, 100, { message: "O email deve ter entre 5 e 100 caracteres." })
  email?: string;

  @IsOptional()
  @IsString()
  @Length(10, 11, { message: "O telefone deve ter entre 10 e 11 caracteres." })
  phone?: string;
}
