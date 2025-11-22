import { IsEmail, IsOptional, IsString, Length } from "class-validator";

export class UserDTO {
  // username
  @IsOptional({ groups: ["update", "login"] })
  @IsString({
    groups: ["create"],
    message: "O nome de usuário deve ser uma string",
  })
  @Length(3, 40, {
    message: "O nome de usuário deve ter entre 3 e 40 caracteres.",
    groups: ["create", "update"],
  })
  username?: string;

  // email
  @IsOptional({ groups: ["update"] })
  @IsString({
    groups: ["create", "login", "requestReset", "resetEmail"],
    message: "O email deve ser uma string",
  })
  @IsEmail(
    {},
    {
      message: "Por favor, forneça um email válido.",
      groups: ["create", "login", "update", "requestReset", "resetEmail"],
    }
  )
  email?: string;

  // password
  @IsOptional({ groups: ["update"] })
  @IsString({
    groups: ["create", "login", "resetPass"],
    message: "A senha deve ser uma string",
  })
  @Length(6, 20, {
    message: "A senha deve ter entre 6 e 20 caracteres.",
    groups: ["create", "resetPass"],
  })
  userPassword?: string;

  // phone
  @IsOptional({ groups: ["update", "login"] })
  @IsString({
    groups: ["create", "resetPass"],
    message: "O número deve ser uma string",
  })
  @Length(11, 11, {
    message: "O número deve ter 11 caracteres",
    groups: ["create", "resetPass"],
  })
  phone?: string;

  // resetToken
  @IsOptional({ groups: ["create"] })
  @IsString({
    groups: ["resetPass", "resetEmail"],
    message: "O resetToken deve ser uma string",
  })
  resetToken?: string;
}