import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('prendas')
export class Prenda {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  nombre!: string;

  @Column({ length: 50 })
  categoria!: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  talla!: string | null;

  @Column({ length: 20 })
  estado!: string;

  @Column('decimal', {
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  precio!: number;

  @Column('text')
  descripcion!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  foto!: string | null;

  // todas las fotos (la primera es la portada); se guarda como JSON en una columna de texto
  @Column({
    type: 'text',
    nullable: true,
    transformer: {
      to: (value: string[] | null | undefined) => (value && value.length ? JSON.stringify(value) : null),
      from: (value: string | null): string[] | null => {
        try {
          return value ? (JSON.parse(value) as string[]) : null;
        } catch {
          return null;
        }
      },
    },
  })
  fotos!: string[] | null;

  // colección a la que pertenece la prenda (null = ninguna)
  @Column({ type: 'int', nullable: true })
  coleccionId!: number | null;

  @Column({ default: true })
  activo!: boolean; // false = eliminada (eliminación lógica)

  // unidades disponibles; las prendas que ya existían quedan con 67
  @Column({ type: 'int', default: 67 })
  stock!: number;

  // se mantiene sincronizada: true cuando el stock llega a 0 (la usan los reportes)
  @Column({ default: false })
  vendida!: boolean;
}
