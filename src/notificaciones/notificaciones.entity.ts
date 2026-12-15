import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('notificaciones')
export class Notificacion {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    destinatario: string;
    @Column({ type: 'varchar', length: 500 })
    titulo: string;
    @Column({ type: 'varchar', length: 500 })
    detalle: string;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    pedidoId: string | null;
    @Column({ type: 'boolean', default: false })
    leido: boolean;
}
