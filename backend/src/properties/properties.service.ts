import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from './entities/property.entity';
import { CreatePropertyDto, UpdatePropertyDto } from './dto/property.dto';
import { PropertyStatus, UserRole } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property)
    private readonly propertiesRepo: Repository<Property>,
  ) {}

  async create(dto: CreatePropertyDto, user: User): Promise<Property> {
    const property = this.propertiesRepo.create({
      title: dto.title,
      description: dto.description,
      type: dto.type,
      city: dto.city,
      state: dto.state,
      address: dto.address,
      pincode: dto.pincode,
      totalValue: dto.totalValue.toFixed(2),
      availableValue: dto.totalValue.toFixed(2),
      minInvestment: (dto.minInvestment ?? 10000).toFixed(2),
      expectedReturnPercent: (dto.expectedReturnPercent ?? 0).toFixed(2),
      images: dto.images ?? [],
      areaSqft: dto.areaSqft?.toFixed(2),
      bedrooms: dto.bedrooms,
      bathrooms: dto.bathrooms,
      amenities: dto.amenities ?? [],
      status: dto.status ?? PropertyStatus.LISTED,
      listedById: user.id,
    });
    return this.propertiesRepo.save(property);
  }

  async saveEntity(property: Property): Promise<Property> {
    return this.propertiesRepo.save(property);
  }

  async findPublicListed(filters?: {
    city?: string;
    type?: string;
    search?: string;
  }): Promise<Property[]> {
    const qb = this.propertiesRepo
      .createQueryBuilder('property')
      .where('property.status IN (:...statuses)', {
        statuses: [PropertyStatus.LISTED, PropertyStatus.FULLY_FUNDED],
      })
      .orderBy('property.createdAt', 'DESC');

    if (filters?.city) {
      qb.andWhere('LOWER(property.city) = LOWER(:city)', {
        city: filters.city,
      });
    }
    if (filters?.type) {
      qb.andWhere('property.type = :type', { type: filters.type });
    }
    if (filters?.search) {
      qb.andWhere(
        '(LOWER(property.title) LIKE :q OR LOWER(property.city) LIKE :q OR LOWER(property.address) LIKE :q)',
        { q: `%${filters.search.toLowerCase()}%` },
      );
    }

    return qb.getMany();
  }

  async findAllAdmin(): Promise<Property[]> {
    return this.propertiesRepo.find({
      relations: ['listedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findMine(userId: string): Promise<Property[]> {
    return this.propertiesRepo.find({
      where: { listedById: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Property> {
    const property = await this.propertiesRepo.findOne({
      where: { id },
      relations: ['listedBy', 'investments', 'investments.user'],
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    return property;
  }

  async update(
    id: string,
    dto: UpdatePropertyDto,
    user: User,
  ): Promise<Property> {
    const property = await this.findById(id);
    this.assertCanManage(property, user);

    const {
      title,
      description,
      type,
      city,
      state,
      address,
      pincode,
      minInvestment,
      expectedReturnPercent,
      images,
      areaSqft,
      bedrooms,
      bathrooms,
      amenities,
      status,
    } = dto;

    if (title !== undefined) property.title = title;
    if (description !== undefined) property.description = description;
    if (type !== undefined) property.type = type;
    if (city !== undefined) property.city = city;
    if (state !== undefined) property.state = state;
    if (address !== undefined) property.address = address;
    if (pincode !== undefined) property.pincode = pincode;
    if (images !== undefined) property.images = images;
    if (bedrooms !== undefined) property.bedrooms = bedrooms;
    if (bathrooms !== undefined) property.bathrooms = bathrooms;
    if (amenities !== undefined) property.amenities = amenities;
    if (status !== undefined) property.status = status;
    if (minInvestment !== undefined) {
      property.minInvestment = minInvestment.toFixed(2);
    }
    if (expectedReturnPercent !== undefined) {
      property.expectedReturnPercent = expectedReturnPercent.toFixed(2);
    }
    if (areaSqft !== undefined) {
      property.areaSqft = areaSqft.toFixed(2);
    }

    await this.propertiesRepo.save(property);
    return this.findById(id);
  }

  async remove(id: string, user: User): Promise<{ message: string }> {
    const property = await this.findById(id);
    this.assertCanManage(property, user);
    await this.propertiesRepo.remove(property);
    return { message: 'Property deleted' };
  }

  async adjustAvailableValue(
    propertyId: string,
    delta: number,
  ): Promise<Property> {
    const property = await this.findById(propertyId);
    const next = Number(property.availableValue) + delta;
    if (next < 0) {
      throw new ForbiddenException('Insufficient available property value');
    }
    property.availableValue = next.toFixed(2);
    if (next === 0) {
      property.status = PropertyStatus.FULLY_FUNDED;
    } else if (property.status === PropertyStatus.FULLY_FUNDED && next > 0) {
      property.status = PropertyStatus.LISTED;
    }
    return this.propertiesRepo.save(property);
  }

  private assertCanManage(property: Property, user: User) {
    if (user.role === UserRole.ADMIN) return;
    if (property.listedById !== user.id) {
      throw new ForbiddenException('You cannot manage this property');
    }
  }
}
