import { Module, Controller, Get, Patch, Param, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Notificacion } from './notificaciones.entity';
import { Roles, Actual, Actor } from '../common/seguridad';
import { uuid } from '../common/validar';
import { In } from 'typeorm';
@Controller('notificaciones')
class NotificacionesController {
    constructor(private db: DatabaseService) { }
    private destinos(a: Actor) { return a.rol === 'cliente' ? [a.id] : [a.id, a.rol]; }
    @Roles('admin', 'vendedor', 'cliente')
    @Get()
    listar(
    @Actual()
    a: Actor) { return this.db.em.find(Notificacion, { where: { destinatario: In(this.destinos(a)) }, order: { fecha: 'DESC' } }); }
    @Roles('admin', 'vendedor', 'cliente')
    @Patch(':id/leida')
    leer(
    @Param('id')
    id: string, 
    @Actual()
    a: Actor) { return this.db.write(async (em) => { const n = await em.findOneBy(Notificacion, { id: uuid(id), destinatario: In(this.destinos(a)) }); if (!n)
        throw new NotFoundException(); n.leido = true; return em.save(n); }); }
}
@Module({ controllers: [NotificacionesController] })
export class NotificacionesModule {
}
