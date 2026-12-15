import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('recuperaciones')
export class Recuperacion {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 254, unique: true })
    usuarioId: string;
    @Column({ type: 'varchar', length: 500 })
    codigo: string;
    @Column({ type: 'timestamptz' })
    vence: Date;
    @Column({ type: 'integer', default: 0 })
    intentos: number;
}
