import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('clientes')
export class Cliente {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    nombre: string;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    correo: string | null;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    telefono: string | null;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    usuarioId: string | null;
    @Column({ type: 'boolean', default: true })
    activo: boolean;
}
