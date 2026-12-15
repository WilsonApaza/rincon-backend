import { Catch, ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
@Catch(QueryFailedError)
export class DbFilter implements ExceptionFilter {
    catch(e: QueryFailedError, host: ArgumentsHost) { const code = (e.driverError as any)?.code; const status = code === '23505' ? 409 : code === '23503' || code === '23514' || code === '22P02' ? 400 : 500; host.switchToHttp().getResponse().status(status).json({ statusCode: status, message: status === 409 ? 'Registro duplicado' : status === 400 ? 'Datos o relación inválidos' : 'Error de base de datos' }); }
}
