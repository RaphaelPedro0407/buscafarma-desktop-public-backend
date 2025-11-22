import { IsNumber, IsOptional, IsString } from "class-validator";

export class StockDTO {
  
  @IsOptional()
  @IsString({ message: "O ID do estoque deve ser uma string" })
  id: string;

  @IsOptional()
  @IsString({ message: "O ID da farmácia deve ser uma string" })
  idPharmacy: string;

  @IsOptional()
  @IsString({ message: "O ID do medicamento deve ser uma string" })
  idMedication: string;

  @IsOptional()
  @IsNumber({}, { message: "A quantidade deve ser um número" })
  quantity: number;
}