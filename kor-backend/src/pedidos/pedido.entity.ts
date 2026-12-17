import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, ManyToOne } from 'typeorm';
import { decimal } from '../common/decimal.js';

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  usuario!: string;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimal })
  total!: number;

  @CreateDateColumn()
  fecha!: Date;

  @OneToMany(() => PedidoItem, (item) => item.pedido, { cascade: true })
  items!: PedidoItem[];
}

@Entity('pedido_items')
export class PedidoItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Pedido, (pedido) => pedido.items, { onDelete: 'CASCADE' })
  pedido!: Pedido;

  @Column()
  prendaId!: number;

  @Column({ length: 120 })
  nombre!: string;

  @Column({ length: 50 })
  categoria!: string;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimal })
  precio!: number;
}
