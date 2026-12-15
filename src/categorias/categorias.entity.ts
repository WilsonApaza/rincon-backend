import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Check } from 'typeorm';
@Entity('categorias')
export class Categoria {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @CreateDateColumn()
    fecha: Date;
    @UpdateDateColumn()
    actualizado: Date;
    @Column({ type: 'varchar', length: 254, unique: true })
    nombre: string;
    @Column({ type: 'boolean', default: true })
    activo: boolean;
}
