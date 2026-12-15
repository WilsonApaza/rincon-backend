import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
@Injectable()
export class DatabaseService {
    constructor(public readonly source: DataSource) { }
    get em() { return this.source.manager; }
    // Serializa escrituras de negocio para evitar ventas duplicadas y carreras de autenticación.
    // Adecuado para la pequeña tienda; en una versión de alta carga usar locks por fila.
    write<T>(fn: (em: EntityManager) => Promise<T>): Promise<T> { return this.source.transaction(async (em) => { await em.query('SELECT pg_advisory_xact_lock(728251)'); return fn(em); }); }
}
