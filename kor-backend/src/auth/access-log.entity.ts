import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('logs_acceso')
export class AccessLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  usuario!: string;

  @Column({ length: 60 })
  ip!: string;

  @Column({ length: 20 })
  evento!: string; // ingreso | salida | fallido

  @Column({ length: 255 })
  browser!: string;

  @CreateDateColumn()
  fecha!: Date;
}
