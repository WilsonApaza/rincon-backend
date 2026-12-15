import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Pedido } from './pedidos.entity';
import { Pago } from '../pagos/pagos.entity';
import { Cliente } from '../clientes/clientes.entity';
import { Configuracion } from '../configuracion/configuracion.entity';
import { tarifas } from '../configuracion/tarifas';
import { obj, text, optional, uuid, money } from '../common/validar';
import { Actor } from '../common/seguridad';
import { descontar, total } from './lineas';
import { notificar } from '../notificaciones/notificar';
export const pedidoVista = (p: Pedido) => ({ ...p, numero: 'PED-' + p.id.slice(0, 8).toUpperCase(), total: p.totalCentavos / 100, shipping: p.shipping / 100, userId: p.usuarioId });
@Injectable()
export class PedidosService {
    constructor(private db: DatabaseService) { }
    async listar(a: Actor) { return (await this.db.em.find(Pedido, { where: a.rol === 'cliente' ? { usuarioId: a.id } : {}, order: { fecha: 'DESC' } })).map(pedidoVista); }
    async crear(input: unknown, receipt: string, a: Actor) { const b = obj(input), d = obj(b.delivery), reference = text(b.reference, 'Referencia', 100).toUpperCase(); if (!['retiro', 'envio'].includes(d.tipo))
        throw new BadRequestException('Entrega inválida'); const delivery = { tipo: d.tipo, departamento: d.tipo === 'retiro' ? 'La Paz' : text(d.departamento, 'Departamento', 30), municipio: d.tipo === 'retiro' ? null : text(d.municipio, 'Municipio', 100), direccion: d.tipo === 'retiro' ? null : text(d.direccion, 'Dirección o agencia', 250), nombre: text(d.nombre || a.nombre, 'Destinatario', 100), telefono: text(d.telefono, 'Teléfono', 30), observaciones: optional(d.observaciones, 'Observaciones', 250) }; return this.db.write(async (em) => { if (await em.findOneBy(Pago, { reference }))
        throw new ConflictException('Referencia ya registrada'); const cliente = await em.findOneBy(Cliente, { usuarioId: a.id, activo: true }); if (!cliente)
        throw new BadRequestException('Cliente no disponible'); const conf = await em.findOneBy(Configuracion, { clave: 'tienda' }); const rates = conf?.valor?.tarifas || tarifas; const shipping = delivery.tipo === 'retiro' ? 0 : money(rates[delivery.departamento]); const lines = await descontar(em, b.cart, a.id, 'Reserva pedido'); const p = await em.save(Pedido, { usuarioId: a.id, clienteId: cliente.id, cliente: a.nombre, lines, delivery, shipping, totalCentavos: total(lines) + shipping, estado: 'Por verificar', tracking: null }); await em.save(Pago, { pedidoId: p.id, reference, receipt, estado: 'Por verificar', revision: null }); await notificar(em, 'admin', 'Comprobante recibido', pedidoVista(p).numero, p.id); return pedidoVista(p); }); }
    async avanzar(id: string, input: unknown, a: Actor) { const b = obj(input); return this.db.write(async (em) => { const p = await em.findOneBy(Pedido, { id: uuid(id) }); if (!p)
        throw new NotFoundException(); const pasos = ['Pago confirmado', 'Preparando', 'Enviado / listo para recoger', 'Entregado']; const i = pasos.indexOf(p.estado); if (i < 0 || i >= 3)
        throw new BadRequestException('Transición inválida'); if (i === 1 && p.delivery.tipo === 'envio')
        p.tracking = { empresa: text(b.empresa, 'Transportadora', 100), guia: text(b.guia, 'Guía', 100) }; p.estado = pasos[i + 1]; await em.save(p); await notificar(em, p.usuarioId, 'Pedido actualizado', p.estado, p.id); return pedidoVista(p); }); }
}
