import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Colección de prendas: tiene un banner (imagen ancha) que se muestra en el archivo. */
@Entity('colecciones')
export class Coleccion {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 80 })
  nombre!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  banner!: string | null;

  @Column({ default: true })
  activo!: boolean; // false = oculta (no se borra)
}
