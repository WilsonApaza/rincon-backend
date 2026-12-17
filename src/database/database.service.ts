import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
@Injectable()
export class DatabaseService {
    constructor(public readonly source: DataSource) { }
    get em() { return this.source.manager; }
    // Serializa escrituras de negocio para evitar ventas duplicadas y carreras de autenticación.
    // Adecuado para la pequeña tienda; en una versión de alta carga usar locks por fila.
    write<T>(fn: (em: EntityManager) => Promise<T>): Promise<T> { return this.source.transaction(async (em) => { await em.query('SELECT pg_advisory_xact_lock(728251)'); return fn(em); }); }
    // Serializa solo operaciones sobre un mismo usuario. Evita que el login de una cuenta
    // espere por operaciones de otras cuentas.
    writeUser<T>(userId: string, fn: (em: EntityManager) => Promise<T>): Promise<T> {
        return this.source.transaction(async (em) => {
            await em.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [userId]);
            return fn(em);
        });
    }
}
