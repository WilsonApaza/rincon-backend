import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
import { Categoria } from '../categorias/categorias.entity';
import { Marca } from '../marcas/marcas.entity';
import { Proveedor } from '../proveedores/proveedores.entity';
@Entity('productos')
export class Producto {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    nombre: string;
    @Column({ type: 'uuid' })
    categoriaId: string;
    @Column({ type: 'uuid' })
    marcaId: string;
    @Column({ type: 'uuid', nullable: true })
    proveedorId: string | null;
    @Column({ type: 'varchar', length: 500 })
    publico: string;
    @Column({ type: 'integer', default: 0 })
    precioCentavos: number;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    descripcion: string | null;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    imagen: string | null;
    @Column({ type: 'boolean', default: true })
    activo: boolean;
    @ManyToOne(() => Categoria, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'categoriaId' })
    categoriaRelacion: Categoria;
    @ManyToOne(() => Marca, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'marcaId' })
    marcaRelacion: Marca;
    @ManyToOne(() => Proveedor, { nullable: true, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'proveedorId' })
    proveedorRelacion: Proveedor;
}
