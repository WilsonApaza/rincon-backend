import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('pagos')
export class Pago {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 254, unique: true })
    pedidoId: string;
    @Column({ type: 'varchar', length: 254, unique: true })
    reference: string;
    @Column({ type: 'varchar', length: 500 })
    receipt: string;
    @Column({ type: 'varchar', length: 500 })
    estado: string;
    @Column({ type: 'jsonb', nullable: true })
    revision: any;
}
