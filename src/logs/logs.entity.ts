import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('logs')
export class LogAcceso {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 500 })
    usuarioId: string;
    @Column({ type: 'varchar', length: 500 })
    correo: string;
    @Column({ type: 'varchar', length: 500 })
    evento: string;
    @Column({ type: 'varchar', length: 500 })
    ip: string;
    @Column({ type: 'varchar', length: 500 })
    navegador: string;
}
