import { Module, Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../common/seguridad';
import { DatabaseService } from '../database/database.service';
import { LogAcceso } from './logs.entity';
@Controller('logs')
class LogsController {
    constructor(private db: DatabaseService) { }
    @Roles('admin')
    @Get()
    listar(
    @Query('evento')
    evento?: string) { return this.db.em.find(LogAcceso, { where: evento ? { evento } : {}, order: { fecha: 'DESC' }, take: 500 }); }
}
@Module({ controllers: [LogsController] })
export class LogsModule {
}
