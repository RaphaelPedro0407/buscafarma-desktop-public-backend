import { IsString, IsIn, IsNotEmpty, IsOptional, IsBoolean } from "class-validator";

export class NotificationDTO {
  @IsString()
  @IsNotEmpty({ message: "O destinatário é obrigatório" })
  recipientId: string;

  @IsString()
  @IsIn(['user', 'pharmacy'], { message: "Tipo de destinatário deve ser 'user' ou 'pharmacy'" })
  recipientType: 'user' | 'pharmacy';

  @IsString()
  @IsOptional()
  senderId: string;

  @IsString()
  @IsNotEmpty({ message: "A mensagem não pode estar vazia" })
  message: string;

  @IsBoolean()
  isRead: boolean;
}