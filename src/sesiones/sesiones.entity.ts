import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('sesiones')
export class Sesion {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    usuarioId: string;
    @Column({ type: 'timestamptz' })
    vence: Date;
    @Column({ type: 'boolean', default: false })
    revocada: boolean;
}
