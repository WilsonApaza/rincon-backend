import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('pedidos')
export class Pedido {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    usuarioId: string;
    @Column({ type: 'varchar', length: 500 })
    clienteId: string;
    @Column({ type: 'varchar', length: 500 })
    cliente: string;
    @Column({ type: 'jsonb' })
    lines: any;
    @Column({ type: 'jsonb' })
    delivery: any;
    @Column({ type: 'integer', default: 0 })
    shipping: number;
    @Column({ type: 'integer', default: 0 })
    totalCentavos: number;
    @Column({ type: 'varchar', length: 500 })
    estado: string;
    @Column({ type: 'jsonb', nullable: true })
    tracking: any;
}
