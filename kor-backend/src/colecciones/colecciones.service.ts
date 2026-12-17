import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coleccion } from './entities/coleccion.entity.js';
import { CreateColeccionDto, UpdateColeccionDto } from './dto/coleccion.dto.js';

@Injectable()
export class ColeccionesService {
  constructor(@InjectRepository(Coleccion) private readonly repo: Repository<Coleccion>) {}

  /** Públicas: solo las visibles, la más nueva primero. */
  findActivas(): Promise<Coleccion[]> {
    return this.repo.find({ where: { activo: true }, order: { id: 'DESC' } });
  }

  /** Para el administrador: incluye las ocultas. */
  findTodas(): Promise<Coleccion[]> {
    return this.repo.find({ order: { id: 'DESC' } });
  }

  create(dto: CreateColeccionDto): Promise<Coleccion> {
    return this.repo.save(this.repo.create({ nombre: dto.nombre.trim(), banner: dto.banner ?? null, activo: true }));
  }

  async update(id: number, dto: UpdateColeccionDto): Promise<Coleccion> {
    const coleccion = await this.repo.findOneBy({ id });
    if (!coleccion) throw new NotFoundException(`Colección #${id} no encontrada`);
    if (dto.nombre !== undefined) coleccion.nombre = dto.nombre.trim();
    if (dto.banner !== undefined) coleccion.banner = dto.banner;
    if (dto.activo !== undefined) coleccion.activo = dto.activo;
    return this.repo.save(coleccion);
  }
}
