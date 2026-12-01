import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingRequest } from './entities/listing-request.entity';
import {
  CreateListingRequestDto,
  ReviewListingRequestDto,
} from './dto/listing-request.dto';
import { User } from '../users/entities/user.entity';
import {
  ListingRequestStatus,
  PropertyStatus,
} from '../common/enums';
import { PropertiesService } from '../properties/properties.service';

@Injectable()
export class ListingRequestsService {
  constructor(
    @InjectRepository(ListingRequest)
    private readonly requestsRepo: Repository<ListingRequest>,
    private readonly propertiesService: PropertiesService,
  ) {}

  async create(dto: CreateListingRequestDto, user: User) {
    const request = this.requestsRepo.create({
      requestedById: user.id,
      title: dto.title,
      description: dto.description,
      type: dto.type,
      city: dto.city,
      state: dto.state,
      address: dto.address,
      pincode: dto.pincode,
      totalValue: dto.totalValue.toFixed(2),
      minInvestment: (dto.minInvestment ?? 10000).toFixed(2),
      expectedReturnPercent: (dto.expectedReturnPercent ?? 0).toFixed(2),
      images: dto.images ?? [],
      areaSqft: dto.areaSqft?.toFixed(2),
      bedrooms: dto.bedrooms,
      bathrooms: dto.bathrooms,
      amenities: dto.amenities ?? [],
      status: ListingRequestStatus.PENDING,
    });
    return this.requestsRepo.save(request);
  }

  async findMine(userId: string) {
    return this.requestsRepo.find({
      where: { requestedById: userId },
      relations: ['property'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllAdmin() {
    return this.requestsRepo.find({
      relations: ['requestedBy', 'property'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string) {
    const request = await this.requestsRepo.findOne({
      where: { id },
      relations: ['requestedBy', 'property'],
    });
    if (!request) {
      throw new NotFoundException('Listing request not found');
    }
    return request;
  }

  async approve(
    id: string,
    admin: User,
    dto: ReviewListingRequestDto,
  ) {
    const request = await this.findById(id);
    if (request.status !== ListingRequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be approved');
    }

    const property = await this.propertiesService.create(
      {
        title: request.title,
        description: request.description,
        type: request.type,
        city: request.city,
        state: request.state,
        address: request.address,
        pincode: request.pincode,
        totalValue: Number(request.totalValue),
        minInvestment: Number(request.minInvestment),
        expectedReturnPercent: Number(request.expectedReturnPercent),
        images: request.images ?? [],
        areaSqft: request.areaSqft ? Number(request.areaSqft) : undefined,
        bedrooms: request.bedrooms,
        bathrooms: request.bathrooms,
        amenities: request.amenities ?? [],
        status: PropertyStatus.LISTED,
      },
      admin,
    );

    // Attribute listing to the requesting user for portfolio/display
    property.listedById = request.requestedById;
    await this.propertiesService.saveEntity(property);

    request.status = ListingRequestStatus.APPROVED;
    request.adminNote = dto.adminNote;
    request.propertyId = property.id;
    request.reviewedById = admin.id;
    await this.requestsRepo.save(request);

    return this.findById(id);
  }

  async reject(id: string, admin: User, dto: ReviewListingRequestDto) {
    const request = await this.findById(id);
    if (request.status !== ListingRequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be rejected');
    }

    request.status = ListingRequestStatus.REJECTED;
    request.adminNote = dto.adminNote || 'Rejected by admin';
    request.reviewedById = admin.id;
    await this.requestsRepo.save(request);
    return this.findById(id);
  }
}
