import { IUserRepository } from "../../domain/interfaces/repositories/IUserRepository";
import { toPublicUser } from "../../domain/entities/user.entity";
import { hashPassword, comparePassword } from "../../infrastructure/auth/bcrypt.utils";
import { generateToken } from "../../infrastructure/auth/jwt.utils";
import { BadRequestError, ConflictError, UnauthorizedError } from "../../interfaces/errors";
import type { RegisterDto, RegisterResponseDto } from "../dtos/auth/register.dto";
import type { LoginDto, LoginResponseDto } from "../dtos/auth/login.dto";
import type { ChangePasswordDto } from "../dtos/auth/change-password.dto";
import type { UserResponseDto, UpdateUserDto } from "../dtos/user/user-response.dto";

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(dto: RegisterDto): Promise<RegisterResponseDto> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictError("El email ya está registrado");
    }

    const hashedPassword = await hashPassword(dto.password);
    const user = await this.userRepository.create({
      nombre: dto.nombre,
      email: dto.email,
      password: hashedPassword,
      rol: "user",
    });

    const token = generateToken({ id: user.id, email: user.email, rol: user.rol });

    return {
      message: "Usuario registrado exitosamente",
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
      token,
    };
  }

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    const isPasswordValid = await comparePassword(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    const token = generateToken({ id: user.id, email: user.email, rol: user.rol });

    return {
      message: "Inicio de sesión exitoso",
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
      token,
    };
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new BadRequestError("Usuario no encontrado");
    }
    return toPublicUser(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto
  ): Promise<{ message: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new BadRequestError("Usuario no encontrado");
    }

    const isPasswordValid = await comparePassword(dto.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("La contraseña actual es incorrecta");
    }

    const hashedPassword = await hashPassword(dto.newPassword);
    await this.userRepository.updatePassword(userId, hashedPassword);

    return { message: "Contraseña actualizada exitosamente" };
  }

  async listUsers(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map(toPublicUser);
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepository.update(id, dto);
    return toPublicUser(user);
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new BadRequestError("Usuario no encontrado");
    }
    await this.userRepository.delete(id);
    return { message: "Usuario eliminado exitosamente" };
  }
}
