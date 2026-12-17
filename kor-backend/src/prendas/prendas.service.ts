import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prenda } from './entities/prenda.entity.js';
import { CreatePrendaDto, UpdatePrendaDto } from './dto/create-prenda.dto.js';

@Injectable()
export class PrendasService implements OnModuleInit {
  constructor(
    @InjectRepository(Prenda)
    private readonly prendaRepo: Repository<Prenda>,
  ) {}

  async onModuleInit() {
    // vendida = sin stock (corrige las filas antiguas marcadas como vendidas)
    await this.prendaRepo.createQueryBuilder().update().set({ vendida: () => 'stock <= 0' }).execute();
    if ((await this.prendaRepo.count()) > 0) return;
    await this.prendaRepo.save([
      { nombre: 'Chaqueta de mezclilla 90s', categoria: 'Chaquetas', talla: 'M', estado: 'Usado', precio: 45, descripcion: 'Denim grueso, desgaste natural en los codos.' },
      { nombre: 'Polera boxy blanca', categoria: 'Poleras', talla: 'L', estado: 'Nuevo', precio: 18, descripcion: 'Algodón pesado, corte amplio, sin etiquetas.' },
      { nombre: 'Pantalón cargo verde oliva', categoria: 'Pantalones', talla: 'M', estado: 'Usado', precio: 32, descripcion: 'Seis bolsillos y cintura ajustable.' },
      { nombre: 'Zapatillas de cuero negras', categoria: 'Zapatos', talla: '42', estado: 'Usado', precio: 55, descripcion: 'Suela renovada, cuero en buen estado.' },
      { nombre: 'Gorro de lana gris', categoria: 'Accesorios', talla: 'M', estado: 'Nuevo', precio: 12, descripcion: 'Tejido grueso con forro interno suave.' },
    ]);
  }

  /** Catálogo público: sin las prendas eliminadas lógicamente. */
  findAll(): Promise<Prenda[]> {
    return this.prendaRepo.find({ where: { activo: true }, order: { id: 'ASC' } });
  }

  /** Para el administrador: incluye las eliminadas. */
  findTodas(): Promise<Prenda[]> {
    return this.prendaRepo.find({ order: { id: 'ASC' } });
  }

  create(dto: CreatePrendaDto): Promise<Prenda> {
    const nueva = this.prendaRepo.create({
      nombre: dto.nombre.trim(),
      categoria: dto.categoria,
      talla: dto.talla?.trim().toUpperCase() || null,
      estado: dto.estado,
      precio: dto.precio,
      descripcion: dto.descripcion,
      fotos: dto.fotos?.length ? dto.fotos : null,
      foto: dto.fotos?.[0] ?? dto.foto ?? null, // la portada siempre es la primera foto
      coleccionId: dto.coleccionId ?? null,
      stock: dto.stock ?? 0,
      activo: true,
      vendida: (dto.stock ?? 0) <= 0,
    });
    return this.prendaRepo.save(nueva);
  }

  async update(id: number, dto: UpdatePrendaDto): Promise<Prenda> {
    const prenda = await this.buscar(id);
    // solo se copian los campos que llegaron, para que un PATCH no borre los demás
    Object.assign(prenda, Object.fromEntries(Object.entries(dto).filter(([, valor]) => valor !== undefined)));
    prenda.nombre = prenda.nombre.trim();
    if (dto.talla !== undefined) prenda.talla = dto.talla.trim().toUpperCase() || null;
    if (dto.fotos !== undefined) prenda.foto = dto.fotos[0] ?? null;
    if (dto.stock !== undefined) prenda.vendida = dto.stock <= 0;
    return this.prendaRepo.save(prenda);
  }

  async cambiarEstado(id: number, activo: boolean): Promise<Prenda> {
    const prenda = await this.buscar(id);
    prenda.activo = activo;
    return this.prendaRepo.save(prenda);
  }

  private async buscar(id: number): Promise<Prenda> {
    const prenda = await this.prendaRepo.findOneBy({ id });
    if (!prenda) throw new NotFoundException(`Prenda #${id} no encontrada`);
    return prenda;
  }
}
