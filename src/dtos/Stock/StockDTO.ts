import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class StockDTO {

  @IsOptional({ groups: ["update"] })
  @IsString({ message: "O ID do estoque deve ser uma string" })
  id: string;

  @IsString({ message: "O ID da farmácia deve ser uma string", groups: ["create"] })
  @IsOptional({ groups: ["update", "create"] })
  idPharmacy: string;

  @IsString({ message: "O ID do medicamento deve ser uma string", groups: ["create"] })
  @IsOptional({ groups: ["update"] })
  idMedication: string;

  @IsNumber({}, { message: "A quantidade deve ser um número", groups: ["create"] })
  @IsOptional({ groups: ["update"] })
  quantity: number;

  @IsNumber({}, { message: "O preço deve ser um número", groups: ["create"] })
  @IsOptional({ groups: ["update"] })
  price: number;

  @IsOptional({ groups: ["create", "update"] })
  @IsBoolean({ message: "isPopularPharmacy deve ser um booleano" })
  isPopularPharmacy: boolean;
}