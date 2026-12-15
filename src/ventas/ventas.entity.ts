import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('ventas')
export class Venta {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    pedidoId: string | null;
    @Column({ type: 'varchar', length: 500 })
    clienteId: string;
    @Column({ type: 'varchar', length: 500 })
    cliente: string;
    @Column({ type: 'jsonb' })
    lines: any;
    @Column({ type: 'integer', default: 0 })
    totalCentavos: number;
    @Column({ type: 'varchar', length: 500 })
    canal: string;
}
