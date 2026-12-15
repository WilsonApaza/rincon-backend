import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
import { Variante } from '../variantes/variantes.entity';
@Entity('movimientos')
export class Movimiento {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'uuid' })
    varianteId: string;
    @Column({ type: 'integer', default: 0 })
    cantidad: number;
    @Column({ type: 'varchar', length: 500 })
    motivo: string;
    @Column({ type: 'varchar', length: 500 })
    usuarioId: string;
    @ManyToOne(() => Variante, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'varianteId' })
    varianteRelacion: Variante;
}
