import {
    Entity,
    Column,
    PrimaryColumn,
    CreateDateColumn
} from 'typeorm';

@Entity('comprobantes')
export class Comprobante {

    @PrimaryColumn({
        type: 'varchar',
        length: 100
    })
    id: string;

    @Column({
        type: 'varchar',
        length: 50
    })
    mime: string;

    @Column({
        type: 'bytea'
    })
    contenido: Buffer;

    @CreateDateColumn()
    fecha: Date;
}