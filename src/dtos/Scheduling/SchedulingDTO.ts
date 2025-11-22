import { IsString, IsArray, ArrayMinSize, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { MedicationItemDTO } from "./MedicationItemDTO";

export class SchedulingDTO {
  @IsString({ message: "O ID do usuário deve ser uma string" })
  idUser: string;

  @IsString({ message: "O ID da farmácia deve ser uma string" })
  idPharmacy: string;

  @IsArray({ message: "Os medicamentos devem ser um array" })
  @ArrayMinSize(1, { message: "Deve haver pelo menos 1 medicamento" })
  @ValidateNested({ each: true })
  @Type(() => MedicationItemDTO)
  medications: MedicationItemDTO[];
}
