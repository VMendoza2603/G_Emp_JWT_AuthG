import { IUserRepository } from "../../domain/interfaces/repositories/IUserRepository";
import { UserEntity, toPublicUser } from "../../domain/entities/user.entity";
import { hashPassword, comparePassword } from "../../infrastructure/auth/bcrypt.utils";
import { generateToken } from "../../infrastructure/auth/jwt.utils";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../interfaces/errors";
import type { RegisterDto, AuthResponseDto } from "../dtos/auth/register.dto";
import type { LoginDto } from "../dtos/auth/login.dto";
import type { ChangePasswordDto } from "../dtos/auth/change-password.dto";
import type { UserResponseDto, UpdateUserDto } from "../dtos/user/user-response.dto";

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  private authResponse(user: UserEntity, message: string): AuthResponseDto {
    return {
      message,
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol, isDemo: user.isDemo },
      token: generateToken({ id: user.id, email: user.email, rol: user.rol }),
    };
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) throw new ConflictError("El email ya está registrado");

    // Toda cuenta nueva es de solo lectura; un admin puede promoverla después
    const user = await this.userRepository.create({
      nombre: dto.nombre,
      email: dto.email,
      password: await hashPassword(dto.password),
      rol: "user",
    });
    return this.authResponse(user, "Usuario registrado exitosamente");
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findByEmail(dto.email);
    // Se compara siempre (aunque no exista el usuario) para no revelar qué emails están registrados
    const valid = await comparePassword(dto.password, user?.password ?? "");
    if (!user || !valid) throw new UnauthorizedError("Credenciales inválidas");
    return this.authResponse(user, "Inicio de sesión exitoso");
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError("Usuario no encontrado");
    return toPublicUser(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError("Usuario no encontrado");
    if (user.isDemo) throw new ForbiddenError("Acción no disponible en la cuenta demo");
    if (!user.password) throw new BadRequestError("Las cuentas de Google no tienen contraseña");

    const valid = await comparePassword(dto.currentPassword, user.password);
    if (!valid) throw new UnauthorizedError("La contraseña actual es incorrecta");

    await this.userRepository.updatePassword(userId, await hashPassword(dto.newPassword));
    return { message: "Contraseña actualizada exitosamente" };
  }

  async listUsers(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map(toPublicUser);
  }

  async updateUser(actorId: string, id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    if (actorId === id && dto.rol) {
      throw new BadRequestError("No puedes cambiar tu propio rol");
    }
    const user = await this.userRepository.update(id, dto);
    if (!user) throw new NotFoundError("Usuario no encontrado");
    return toPublicUser(user);
  }

  async deleteUser(actorId: string, id: string): Promise<{ message: string }> {
    if (actorId === id) throw new BadRequestError("No puedes eliminar tu propia cuenta");
    const user = await this.userRepository.delete(id);
    if (!user) throw new NotFoundError("Usuario no encontrado");
    return { message: "Usuario eliminado exitosamente" };
  }
}
