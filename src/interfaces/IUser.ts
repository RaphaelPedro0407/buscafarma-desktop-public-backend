export interface IUser {
  id: string;
  username: string;
  email: string;
  profileImage?: string;
  userPassword: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
  passwordResetToken?: string;
  comparePassword?(senha: string): Promise<boolean>;
}
