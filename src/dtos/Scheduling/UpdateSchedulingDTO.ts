import { IsDateString, IsEnum, IsOptional } from "class-validator";
import { SchedulingStatus } from "../../enums/Pharmacy/SchedulingStatus";

export class UpdateSchedulingDTO {
  @IsOptional()
  @IsDateString({}, { message: "A data deve estar em formato ISO válido" })
  date?: Date;

  @IsOptional()
  @IsEnum(SchedulingStatus, { message: "O status deve ser válido" })
  status?: SchedulingStatus;
}