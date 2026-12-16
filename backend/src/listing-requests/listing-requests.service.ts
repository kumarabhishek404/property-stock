import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ListingRequest,
  ListingRequestDocument,
} from './entities/listing-request.entity';
import {
  CreateListingRequestDto,
  ReviewListingRequestDto,
} from './dto/listing-request.dto';
import { User } from '../users/entities/user.entity';
import { ListingRequestStatus, PropertyStatus } from '../common/enums';
import { PropertiesService } from '../properties/properties.service';
import { Property } from '../properties/entities/property.entity';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class ListingRequestsService {
  constructor(
    @InjectModel(ListingRequest.name)
    private readonly requestsModel: Model<ListingRequestDocument>,
    private readonly propertiesService: PropertiesService,
  ) {}

  async create(dto: CreateListingRequestDto, user: User) {
    const request = await this.requestsModel.create({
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
    return this.toRequest(request);
  }

  async findMine(userId: string) {
    const requests = await this.requestsModel
      .find({ requestedById: userId })
      .populate('propertyId')
      .sort({ createdAt: -1 })
      .exec();
    return requests.map((r) => this.toRequest(r, false, true));
  }

  async findAllAdmin() {
    const requests = await this.requestsModel
      .find()
      .populate('requestedById')
      .populate('propertyId')
      .sort({ createdAt: -1 })
      .exec();
    return requests.map((r) => this.toRequest(r, true, true));
  }

  async findById(id: string) {
    const request = await this.requestsModel
      .findById(id)
      .populate('requestedById')
      .populate('propertyId')
      .exec();
    if (!request) {
      throw new NotFoundException('Listing request not found');
    }
    return this.toRequest(request, true, true);
  }

  async approve(id: string, admin: User, dto: ReviewListingRequestDto) {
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

    property.listedById = request.requestedById;
    await this.propertiesService.saveEntity(property);

    await this.requestsModel
      .findByIdAndUpdate(id, {
        status: ListingRequestStatus.APPROVED,
        adminNote: dto.adminNote,
        propertyId: property.id,
        reviewedById: admin.id,
      })
      .exec();

    return this.findById(id);
  }

  async reject(id: string, admin: User, dto: ReviewListingRequestDto) {
    const request = await this.findById(id);
    if (request.status !== ListingRequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be rejected');
    }

    await this.requestsModel
      .findByIdAndUpdate(id, {
        status: ListingRequestStatus.REJECTED,
        adminNote: dto.adminNote || 'Rejected by admin',
        reviewedById: admin.id,
      })
      .exec();
    return this.findById(id);
  }

  private toRequest(
    doc: ListingRequestDocument,
    mapRequestedBy = false,
    mapProperty = false,
  ): ListingRequest {
    const plain = doc.toObject() as ListingRequest & {
      requestedById?: unknown;
      propertyId?: unknown;
    };
    plain.id = getDocId(doc);

    if (
      mapRequestedBy &&
      plain.requestedById &&
      typeof plain.requestedById === 'object'
    ) {
      plain.requestedBy = plain.requestedById as User;
      plain.requestedById = getDocId(plain.requestedBy as User);
    }

    if (mapProperty && plain.propertyId && typeof plain.propertyId === 'object') {
      plain.property = plain.propertyId as Property;
      plain.propertyId = getDocId(plain.property as Property);
    }

    return plain;
  }
}
