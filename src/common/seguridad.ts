import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';
export type Rol = 'admin' | 'vendedor' | 'cliente';
export type Actor = {
    id: string;
    correo: string;
    nombre: string;
    rol: Rol;
    sesionId: string;
};
export const Publico = () => SetMetadata('publico', true);
export const Roles = (...roles: Rol[]) => SetMetadata('roles', roles);
export const Actual = createParamDecorator((_d: unknown, c: ExecutionContext): Actor => c.switchToHttp().getRequest().actor);
