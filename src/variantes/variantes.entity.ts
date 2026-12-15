import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
import { Producto } from '../productos/productos.entity';
@Entity('variantes')
@Unique(['productoId', 'talla', 'color'])
@Check('stock >= 0')
export class Variante {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'uuid' })
    productoId: string;
    @Column({ type: 'varchar', length: 254, unique: true })
    sku: string;
    @Column({ type: 'varchar', length: 500 })
    talla: string;
    @Column({ type: 'varchar', length: 500 })
    color: string;
    @Column({ type: 'integer', default: 0 })
    stock: number;
    @Column({ type: 'boolean', default: true })
    activo: boolean;
    @ManyToOne(() => Producto, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'productoId' })
    productoRelacion: Producto;
}
