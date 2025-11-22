import { IsNumber, IsInt, IsString, Min, Max } from "class-validator";

export class MedicationItemDTO {
  @IsString({ message: "O ID do estoque deve ser uma string" })
  idStock: string;

  @IsNumber({}, { message: "A quantidade deve ser um número" })
  @IsInt({ message: "A quantidade deve ser um número inteiro"})
  @Min(1, { message: "A quantidade mínima é 1" })
  @Max(10, { message: "A quantidade máxima é 10" })
  quantity: number;
}