import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { Property, PropertyDocument } from './entities/property.entity';
import { CreatePropertyDto, UpdatePropertyDto } from './dto/property.dto';
import { PropertyStatus, UserRole } from '../common/enums';
import { User } from '../users/entities/user.entity';
import { Investment } from '../investments/entities/investment.entity';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name)
    private readonly propertiesModel: Model<PropertyDocument>,
    @InjectModel(Investment.name)
    private readonly investmentsModel: Model<Investment>,
  ) {}

  async create(dto: CreatePropertyDto, user: User): Promise<Property> {
    const property = await this.propertiesModel.create({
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
      listingType: dto.listingType ?? 'buy',
      featured: dto.featured ?? false,
      visibility: dto.visibility,
      listedById: user.id,
    });
    return this.toProperty(property);
  }

  async saveEntity(property: Property): Promise<Property> {
    const updated = await this.propertiesModel
      .findByIdAndUpdate(property.id, property, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('Property not found');
    }
    return this.toProperty(updated);
  }

  async findPublicListed(filters?: {
    city?: string;
    type?: string;
    search?: string;
  }): Promise<Property[]> {
    const query: FilterQuery<PropertyDocument> = {
      status: {
        $in: [PropertyStatus.LISTED, PropertyStatus.FULLY_FUNDED],
      },
    };

    if (filters?.city) {
      query.city = new RegExp(`^${escapeRegex(filters.city)}$`, 'i');
    }
    if (filters?.type) {
      query.type = filters.type;
    }
    if (filters?.search) {
      const q = new RegExp(escapeRegex(filters.search), 'i');
      query.$or = [{ title: q }, { city: q }, { address: q }];
    }

    const properties = await this.propertiesModel
      .find(query)
      .sort({ createdAt: -1 })
      .exec();
    return properties.map((p) => this.toProperty(p));
  }

  async findAllAdmin(): Promise<Property[]> {
    const properties = await this.propertiesModel
      .find()
      .populate('listedById')
      .sort({ createdAt: -1 })
      .exec();
    return properties.map((p) => this.toProperty(p, true));
  }

  async findMine(userId: string): Promise<Property[]> {
    const properties = await this.propertiesModel
      .find({ listedById: userId })
      .sort({ createdAt: -1 })
      .exec();
    return properties.map((p) => this.toProperty(p));
  }

  async findById(id: string): Promise<Property> {
    const property = await this.propertiesModel
      .findById(id)
      .populate('listedById')
      .exec();
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const investments = await this.investmentsModel
      .find({ propertyId: getDocId(property) })
      .populate('userId')
      .exec();

    const result = this.toProperty(property, true);
    result.investments = investments.map((inv) => {
      const plain = inv.toObject() as Investment & {
        userId?: unknown;
        user?: User;
      };
      plain.id = getDocId(inv);
      if (plain.userId && typeof plain.userId === 'object') {
        plain.user = plain.userId as User;
        plain.userId = getDocId(plain.user as User);
      }
      return plain;
    });
    return result;
  }

  async update(
    id: string,
    dto: UpdatePropertyDto,
    user: User,
  ): Promise<Property> {
    const property = await this.findById(id);
    this.assertCanManage(property, user);

    if (dto.title !== undefined) property.title = dto.title;
    if (dto.description !== undefined) property.description = dto.description;
    if (dto.type !== undefined) property.type = dto.type;
    if (dto.city !== undefined) property.city = dto.city;
    if (dto.state !== undefined) property.state = dto.state;
    if (dto.address !== undefined) property.address = dto.address;
    if (dto.pincode !== undefined) property.pincode = dto.pincode;
    if (dto.images !== undefined) property.images = dto.images;
    if (dto.bedrooms !== undefined) property.bedrooms = dto.bedrooms;
    if (dto.bathrooms !== undefined) property.bathrooms = dto.bathrooms;
    if (dto.amenities !== undefined) property.amenities = dto.amenities;
    if (dto.status !== undefined) property.status = dto.status;
    if (dto.listingType !== undefined) property.listingType = dto.listingType;
    if (dto.featured !== undefined) property.featured = dto.featured;
    if (dto.visibility !== undefined) property.visibility = dto.visibility;
    if (dto.totalValue !== undefined) {
      property.totalValue = dto.totalValue.toFixed(2);
    }
    if (dto.minInvestment !== undefined) {
      property.minInvestment = dto.minInvestment.toFixed(2);
    }
    if (dto.expectedReturnPercent !== undefined) {
      property.expectedReturnPercent = dto.expectedReturnPercent.toFixed(2);
    }
    if (dto.areaSqft !== undefined) {
      property.areaSqft = dto.areaSqft.toFixed(2);
    }

    await this.saveEntity(property);
    return this.findById(id);
  }

  async remove(id: string, user: User): Promise<{ message: string }> {
    const property = await this.findById(id);
    this.assertCanManage(property, user);
    await this.propertiesModel.findByIdAndDelete(id).exec();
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
    return this.saveEntity(property);
  }

  private assertCanManage(property: Property, user: User) {
    if (user.role === UserRole.ADMIN) return;
    if (property.listedById !== user.id) {
      throw new ForbiddenException('You cannot manage this property');
    }
  }

  private toProperty(doc: PropertyDocument, mapListedBy = false): Property {
    const plain = doc.toObject() as Property & { listedById?: unknown };
    plain.id = getDocId(doc);
    if (
      mapListedBy &&
      plain.listedById &&
      typeof plain.listedById === 'object'
    ) {
      plain.listedBy = plain.listedById as User;
      plain.listedById = getDocId(plain.listedBy as User);
    }
    return plain;
  }
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
