import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120, unique: true })
  email!: string;

  @Column({ length: 100 })
  passwordHash!: string;

  @Column({ length: 20, default: 'cliente' })
  rol!: string;

  @Column({ default: 0 })
  intentosFallidos!: number;

  @Column({ type: 'datetime', nullable: true })
  bloqueadoHasta!: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  resetTokenHash!: string | null;

  @Column({ type: 'datetime', nullable: true })
  resetVence!: Date | null;

  @Column({ default: true })
  activo!: boolean;
}
