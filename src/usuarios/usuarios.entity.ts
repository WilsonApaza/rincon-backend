import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('usuarios')
export class Usuario {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    nombre: string;
    @Column({ type: 'varchar', length: 254, unique: true })
    correo: string;
    @Column({ type: 'varchar', length: 500 })
    clave: string;
    @Column({ type: 'varchar', length: 500 })
    rol: string;
    @Column({ type: 'varchar', length: 1000, nullable: true })
    telefono: string | null;
    @Column({ type: 'integer', default: 0 })
    intentos: number;
    @Column({ type: 'timestamptz', nullable: true })
    bloqueadoHasta: Date | null;
    @Column({ type: 'boolean', default: true })
    activo: boolean;
}
