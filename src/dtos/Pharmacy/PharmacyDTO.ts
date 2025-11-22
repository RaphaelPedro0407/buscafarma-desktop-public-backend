import { IsEmail, IsOptional, IsString, Length, IsNumber, IsBoolean } from "class-validator";

export class PharmacyDTO {
  // CNPJ
  @IsOptional({ groups: ["update"] })
  @IsString({ groups: ["create"], message: "O CNPJ deve ser uma string" })
  @Length(14, 14, { message: "O CNPJ deve ter 14 caracteres.", groups: ["create", "update"] })
  CNPJ: string;

  // Nome da farmácia
  @IsOptional({ groups: ["update"] })
  @IsString({ groups: ["create"], message: "O nome da farmácia deve ser uma string" })
  @Length(3, 100, { message: "O nome deve ter entre 3 e 100 caracteres.", groups: ["create", "update"] })
  pharmacyName: string;

  // Endereço
  @IsOptional({ groups: ["update"] })
  @IsString({ message: "O endereço deve ser uma string" })
  address: string;

  @IsOptional({ groups: ["update"] })
  @IsNumber({}, { message: "O número deve ser numérico" })
  addressNumber: number;

  // CEP
  @IsOptional({ groups: ["update"] })
  @IsString({ message: "O CEP deve ser uma string" })
  @Length(8, 8, { message: "O CEP deve ter 8 caracteres.", groups: ["create", "update"] })
  CEP: string;

  @IsOptional({ groups: ["update"] })
  @IsNumber({}, { message: "A latitude deve ser um número" })
  latitude: number;

  @IsOptional({ groups: ["update"] })
  @IsNumber({}, { message: "A longitude deve ser um número" })
  longitude: number;
  // Popular
  @IsOptional({ groups: ["update"] })
  @IsBoolean({ message: "isrPharmacy deve ser um booleano" })
  isPharmacy: boolean;

  // Email
  @IsOptional({ groups: ["update"] })
  @IsEmail({}, { message: "O email deve ser válido", groups: ["create"] })
  @Length(5, 100, { message: "O email deve ter entre 5 e 100 caracteres.", groups: ["create", "update"] })
  email: string;

  // Telefone
  @IsOptional({ groups: ["update"] })
  @IsString({ message: "O telefone deve ser uma string" })
  @Length(10, 11, { message: "O telefone deve ter entre 10 e 11 caracteres.", groups: ["create", "update"] })
  phone: string;

  // Senha
  @IsOptional({ groups: ["update"] })
  @IsString({ message: "A senha deve ser uma string" })
  @Length(6, 100, { message: "A senha deve ter entre 6 e 100 caracteres." })
  pharmacyPassword: string;

  // Token
  @IsOptional({ groups: ["update"] })
  @IsString({ message: "O token deve ser uma string" })
  passwordResetToken: string;
}