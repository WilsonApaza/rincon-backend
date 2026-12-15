import { DatabaseService } from './database.service';
import { Usuario } from '../usuarios/usuarios.entity';
import { Cliente } from '../clientes/clientes.entity';
import { Categoria } from '../categorias/categorias.entity';
import { Marca } from '../marcas/marcas.entity';
import { Producto } from '../productos/productos.entity';
import { Variante } from '../variantes/variantes.entity';
import * as bcrypt from 'bcryptjs';
import { seguridad } from '../config/seguridad.config';
import { validarClave } from '../auth/clave';
import { email, text } from '../common/validar';
import { required, dev } from '../config/entorno';
async function crearAdministrador(db: DatabaseService) {

    await db.write(async em => {

        const existe = await em.findOneBy(Usuario, {
            rol: 'admin',
            activo: true
        });

        if (existe) return;

        const nombre = text(
            required('ADMIN_NOMBRE'),
            'Nombre',
            100
        );

        const correo = email(
            required('ADMIN_CORREO')
        );

        const password = validarClave(
            required('ADMIN_CLAVE')
        );

        const clave = await bcrypt.hash(
            password,
            seguridad.bcryptRounds
        );

        await em.save(Usuario, {

            nombre,
            correo,
            clave,

            rol: 'admin',
            activo: true,
            intentos: 0,
            bloqueadoHasta: null

        });
    });
}

export async function seed(db: DatabaseService) { 
    if (!dev) {

    await crearAdministrador(db);

    return;
}
    if (process.env.DEMO_SEED !== 'true')
    return; await db.write(async (em) => { if (await em.count(Usuario))
    return; for (const [nombre, correo, rol, pass] of [['Administrador', 'admin@rincon.local', 'admin', 'RinconAdmin2026!'], ['Vendedor', 'vendedor@rincon.local', 'vendedor', 'RinconVentas2026!'], ['Valeria Mendoza', 'valeria@example.com', 'cliente', 'RinconCliente2026!']]) {
    const u = await em.save(Usuario, { nombre, correo, rol, clave: await bcrypt.hash(pass, seguridad.bcryptRounds), activo: true, intentos: 0, bloqueadoHasta: null });
    if (rol === 'cliente')
        await em.save(Cliente, { nombre, correo, usuarioId: u.id, activo: true });
} await em.save(Cliente, { nombre: 'Cliente general', activo: true }); const c = await em.save(Categoria, { nombre: 'Poleras', activo: true }); const m = await em.save(Marca, { nombre: 'Genérica', activo: true }); const p = await em.save(Producto, { nombre: 'Polera de prueba', categoriaId: c.id, marcaId: m.id, publico: 'Unisex', precioCentavos: 8900, activo: true, descripcion: 'Prenda ficticia' }); await em.save(Variante, { productoId: p.id, sku: 'RIN-DEMO-M', talla: 'M', color: 'Negro', stock: 20, activo: true }); }); }
