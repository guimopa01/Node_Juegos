import { EntitySchema } from 'typeorm';

export class Etiqueta {
    constructor(nombre){
        this.nombre = nombre;
    }
}

export const EtiquetaSchema = new EntitySchema({
    name: 'Etiqueta',
    target: Etiqueta,
    tableName: 'etiqueta',
    columns:{
        id:{
            type: 'integer',
            primary: true,
            generated: true,
        },
        nombre:{
            type: 'varchar',
            length: 100,
            unique: true,
        },
    },
});