import { IUser } from "../interfaces/IUser";
import { User } from "../models/User";

import Logger from "../config/Logger";
import { UserDTO } from "../dtos/User/UserDTO";
import bcrypt from "bcryptjs";
import { BadRequestError, ConflictError } from "../errors/AppError";


export class UserService {
    
  async createUser(createUser: UserDTO): Promise<IUser> {
    const existingUser = await User.findOne({ where: { email: createUser.email } });

    if (!createUser.username || !createUser.email || !createUser.userPassword || !createUser.phone) {
      throw new BadRequestError("Todos os campos obrigatórios devem ser preenchidos.");
    }

    if (existingUser)
      throw new ConflictError("Email já está em uso.");

    try {
      const user = await User.create({
        username: createUser.username,
        email: createUser.email,
        userPassword: createUser.userPassword,
        phone: createUser.phone,
      });

      return user;
    } catch (error) {
      Logger.error("Erro ao criar usuário: ", error);
      throw new BadRequestError("Erro ao criar usuário");
    }
  }


  
  async updateUserPassword(id: string, newPassword: string): Promise<IUser> {
    const user = await User.findByPk(id);

    if (!user) {
        throw new BadRequestError("Usuário não encontrado");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await user.update({ userPassword: hashedPassword });

    return user;
  }


  async updateUserEmail(id: string, email: string): Promise<IUser>{
    const user = await User.findByPk(id);

    if (!user) {
      throw new BadRequestError("Usuário não encontrado");
    }

    const existingUser = await User.findOne({ where: { email } });

    if (existingUser && existingUser.id !== id) {
      throw new ConflictError("Email já está em uso.");
    }

    await user.update({ email });

    return user;
  }


  async updateUser(id: string, updateUser: UserDTO): Promise<IUser> {
    const user = await User.findByPk(id);

    if (!user) {
        throw new BadRequestError("Usuário não encontrado");
    }

    if (updateUser.email) {
        throw new BadRequestError("A alteração do email requer verificação");
    }

    if (updateUser.userPassword) {
        throw new BadRequestError("A alteração da senha requer verificação");
    }

    const allowedUpdates = ['username', 'phone'];

    const filteredUserData = Object.fromEntries(
        Object.entries(updateUser).filter(
        ([key, value]) => allowedUpdates.includes(key) && value !== undefined
        )
    ) as Partial<UserDTO>;

    if (Object.keys(filteredUserData).length === 0) {
        throw new BadRequestError("Nenhuma alteração válida fornecida");
    }

    const isDataEqual = Object.keys(filteredUserData).every(
        (key) =>
        filteredUserData[key as keyof UserDTO] ===
        (user.get(key as keyof IUser) as any)
    );

    if (isDataEqual) {
        throw new BadRequestError("Nenhuma alteração detectada. Os dados são iguais.");
    }

    await user.update(filteredUserData);

    return user;
  }


  async getUserById(id: string): Promise<User> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new BadRequestError("Usuário não encontrado");
    }

    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const user = await User.findOne({
      where: { email },
    });
    return user;
  }

  async getUserByUsername(username: string): Promise<IUser | null>{
    const user = await User.findOne({
      where: { username },
    });
    return user;
  }


  async getAllUsers(): Promise<IUser[] | null> {
    const users = await User.findAll();
    if (!users || users.length === 0) {
      return null;
    }
    return users.map(user => user.toJSON() as IUser);
  }

  async getUserProfileImage(id: string): Promise<string | null>{
    const user = await User.findByPk(id);

    if(!user){
        throw new BadRequestError("O usuário não existe");
    }

    if (!user.profileImage) {
        return null;
    }

    return user.profileImage;
  }

  async setUserProfileImage(id: string, imageName: string): Promise<boolean> {
    const user = await User.findByPk(id);

    if (!user) {
        throw new BadRequestError("O usuário não existe");
    }

    if (user.profileImage === imageName) return false;

    await user.update({ profileImage: imageName });

    return true; 
  }

  async deleteUser(id: string): Promise<void> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new BadRequestError("Usuário não encontrado");
    }

    await user.destroy();
  }
}

export const userService = new UserService();