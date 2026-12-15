import { EntityManager } from 'typeorm';
import { Notificacion } from './notificaciones.entity';
export async function notificar(em: EntityManager, destinatario: string, titulo: string, detalle: string, pedidoId?: string) { return em.save(Notificacion, { destinatario, titulo, detalle, pedidoId: pedidoId || null, leido: false }); }
