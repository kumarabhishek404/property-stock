import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { Property, PropertyDocument } from '../properties/entities/property.entity';
import {
  ListingRequest,
  ListingRequestDocument,
} from '../listing-requests/entities/listing-request.entity';
import {
  ContactRequest,
  ContactDocument,
  ContactStatus,
} from '../crm/entities/contact.entity';
import {
  Lead,
  LeadDocument,
  LeadPriority,
  LeadStatus,
} from '../crm/entities/lead.entity';
import {
  ListingRequestStatus,
  PropertyStatus,
  PropertyType,
  UserRole,
} from '../common/enums';
import { LAND_IMAGES } from '../properties/properties.seed';

const HOUSE_IMG =
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80';
const FLAT_IMG =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80';
const SHOP_IMG =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80';

@Injectable()
export class JwbDemoSeed {
  private readonly logger = new Logger(JwbDemoSeed.name);

  constructor(
    private readonly usersService: UsersService,
    @InjectModel(Property.name)
    private readonly propertiesModel: Model<PropertyDocument>,
    @InjectModel(ListingRequest.name)
    private readonly listingRequestsModel: Model<ListingRequestDocument>,
    @InjectModel(ContactRequest.name)
    private readonly contactsModel: Model<ContactDocument>,
    @InjectModel(Lead.name)
    private readonly leadsModel: Model<LeadDocument>,
  ) {}

  async seed() {
    const admin = await this.usersService.findByEmail(
      'admin@propertystock.com',
    );
    if (!admin) {
      this.logger.warn('JWB demo seed skipped — admin missing');
      return;
    }

    let seller = await this.usersService.findByEmail('seller@jwb.in');
    if (!seller) {
      seller = await this.usersService.create({
        name: 'Ramesh Yadav',
        email: 'seller@jwb.in',
        password: 'Seller@123',
        phone: '9123456780',
        role: UserRole.USER,
      });
    } else {
      await this.usersService.ensurePassword('seller@jwb.in', 'Seller@123');
      seller = (await this.usersService.findByEmail('seller@jwb.in'))!;
    }

    let buyer = await this.usersService.findByEmail('buyer@jwb.in');
    if (!buyer) {
      buyer = await this.usersService.create({
        name: 'Priya Sharma',
        email: 'buyer@jwb.in',
        password: 'Buyer@123',
        phone: '9988776655',
        role: UserRole.USER,
      });
    } else {
      await this.usersService.ensurePassword('buyer@jwb.in', 'Buyer@123');
      buyer = (await this.usersService.findByEmail('buyer@jwb.in'))!;
    }

    const prayagrajListings = [
      {
        title: 'Residential Plot, Jhalwa Bypass – Prayagraj',
        description:
          'Clear-title residential plot near Jhalwa Bypass with 30 ft approach road. Ideal for home construction. Sample listing for JWB demo.',
        type: PropertyType.LAND,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Near IIIT Road, Jhalwa',
        pincode: '211012',
        totalValue: '4200000.00',
        availableValue: '4200000.00',
        minInvestment: '4200000.00',
        expectedReturnPercent: '0.00',
        images: [LAND_IMAGES.emptyPlot, LAND_IMAGES.openField, LAND_IMAGES.ruralRoad],
        areaSqft: '1800.00',
        amenities: ['Clear title', '30 ft road', 'Electricity nearby'],
        status: PropertyStatus.LISTED,
        listingType: 'buy',
        featured: true,
        listedById: seller.id,
      },
      {
        title: 'Ready House, Ashok Nagar – Prayagraj',
        description:
          '2 BHK independent house near Tapovan Park, Ashok Nagar. Sample JWB residential buy listing.',
        type: PropertyType.RESIDENTIAL,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Ashok Nagar, near Tapovan Park',
        pincode: '211001',
        totalValue: '6500000.00',
        availableValue: '6500000.00',
        minInvestment: '6500000.00',
        expectedReturnPercent: '0.00',
        images: [HOUSE_IMG, LAND_IMAGES.greenMeadow],
        areaSqft: '1200.00',
        bedrooms: 2,
        bathrooms: 2,
        amenities: ['Parking', 'Water supply', 'Nearby park'],
        status: PropertyStatus.LISTED,
        listingType: 'buy',
        featured: true,
        listedById: admin.id,
      },
      {
        title: '2 BHK Flat for Rent, Civil Lines – Prayagraj',
        description:
          'Semi-furnished flat available for rent in Civil Lines. Sample JWB rental listing.',
        type: PropertyType.RESIDENTIAL,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Civil Lines, MG Marg belt',
        pincode: '211001',
        totalValue: '18000.00',
        availableValue: '18000.00',
        minInvestment: '18000.00',
        expectedReturnPercent: '0.00',
        images: [FLAT_IMG],
        areaSqft: '950.00',
        bedrooms: 2,
        bathrooms: 2,
        amenities: ['Semi-furnished', 'Lift', 'Parking'],
        status: PropertyStatus.LISTED,
        listingType: 'rent',
        featured: false,
        listedById: seller.id,
      },
      {
        title: 'Shop Space, Katra Market – Prayagraj',
        description:
          'Ground-floor commercial shop in Katra market catchment. Sample commercial buy listing.',
        type: PropertyType.COMMERCIAL,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Katra Main Road',
        pincode: '211002',
        totalValue: '8900000.00',
        availableValue: '8900000.00',
        minInvestment: '8900000.00',
        expectedReturnPercent: '0.00',
        images: [SHOP_IMG],
        areaSqft: '450.00',
        amenities: ['Main road facing', 'High footfall'],
        status: PropertyStatus.LISTED,
        listingType: 'buy',
        featured: false,
        listedById: admin.id,
      },
      {
        title: 'Agricultural Land, Naini Belt – Prayagraj',
        description:
          'Agricultural jameen near Naini industrial belt. Sample agri listing for JWB.',
        type: PropertyType.LAND,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Naini outskirts',
        pincode: '211008',
        totalValue: '3200000.00',
        availableValue: '3200000.00',
        minInvestment: '3200000.00',
        expectedReturnPercent: '0.00',
        images: [LAND_IMAGES.farmland, LAND_IMAGES.agriRows],
        areaSqft: '10890.00',
        amenities: ['Farm road', 'Water source'],
        status: PropertyStatus.LISTED,
        listingType: 'buy',
        featured: false,
        listedById: seller.id,
      },
      {
        title: 'Draft Plot Submission, Mundera – Prayagraj',
        description:
          'Seller draft awaiting admin publish. Used to demo pending approvals in JWB Admin.',
        type: PropertyType.LAND,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Mundera Mandi Road',
        pincode: '211011',
        totalValue: '2100000.00',
        availableValue: '2100000.00',
        minInvestment: '2100000.00',
        expectedReturnPercent: '0.00',
        images: [LAND_IMAGES.openField],
        areaSqft: '1350.00',
        amenities: ['Marked boundaries'],
        status: PropertyStatus.DRAFT,
        listingType: 'sell',
        featured: false,
        listedById: seller.id,
      },
    ];

    let createdProps = 0;
    for (const sample of prayagrajListings) {
      const existing = await this.propertiesModel
        .findOne({ title: sample.title })
        .exec();
      if (existing) {
        Object.assign(existing, sample);
        await existing.save();
      } else {
        await this.propertiesModel.create(sample);
        createdProps += 1;
      }
    }

    const pendingTitle = 'Seller Plot, Bamrauli – Pending Approval';
    const existingReq = await this.listingRequestsModel
      .findOne({ title: pendingTitle })
      .exec();
    if (!existingReq) {
      await this.listingRequestsModel.create({
        requestedById: seller.id,
        title: pendingTitle,
        description:
          'Owner-submitted plot near Bamrauli airport road. Pending JWB admin review.',
        type: PropertyType.LAND,
        city: 'Prayagraj',
        state: 'Uttar Pradesh',
        address: 'Bamrauli Airport Road belt',
        pincode: '211012',
        totalValue: '3750000.00',
        minInvestment: '3750000.00',
        expectedReturnPercent: '0.00',
        images: [LAND_IMAGES.emptyPlot, LAND_IMAGES.ruralRoad],
        areaSqft: '1600.00',
        amenities: ['Road access', 'Clear survey'],
        status: ListingRequestStatus.PENDING,
      });
    }

    const contactSamples = [
      {
        name: 'Ankit Verma',
        mobile: '9012345678',
        email: 'ankit@example.com',
        subject: 'Plot in Jhalwa',
        message: 'Looking for 150–200 gaj plot near Jhalwa under 50 lakh.',
        category: 'buy',
        status: ContactStatus.NEW,
      },
      {
        name: 'Suman Devi',
        mobile: '9090909090',
        email: 'suman@example.com',
        subject: 'House construction',
        message: 'Want estimate for duplex construction on my plot in Naini.',
        category: 'construction',
        status: ContactStatus.OPEN,
      },
      {
        name: 'Vikash Tiwari',
        mobile: '9876501234',
        subject: 'PSS for vacant plot',
        message: 'Need monthly security inspection for vacant plot in Jhalwa.',
        category: 'pss',
        status: ContactStatus.NEW,
      },
    ];

    for (const c of contactSamples) {
      const exists = await this.contactsModel
        .findOne({ mobile: c.mobile, message: c.message })
        .exec();
      if (!exists) await this.contactsModel.create(c);
    }

    const leadSamples = [
      {
        name: 'Priya Sharma',
        phone: '9988776655',
        email: 'buyer@jwb.in',
        enquiryType: 'buy',
        source: 'website',
        location: 'Jhalwa, Prayagraj',
        priority: LeadPriority.HIGH,
        status: LeadStatus.INTERESTED,
        notes: 'Budget 40–50L, prefers resale plot.',
      },
      {
        name: 'Mohd Imran',
        phone: '9765432100',
        enquiryType: 'rent',
        source: 'whatsapp',
        location: 'Civil Lines',
        priority: LeadPriority.MEDIUM,
        status: LeadStatus.CONTACTED,
        notes: 'Needs 2BHK by next month.',
      },
      {
        name: 'Neha Gupta',
        phone: '9654321098',
        email: 'neha@example.com',
        enquiryType: 'legal',
        source: 'contact_form',
        location: 'Prayagraj',
        priority: LeadPriority.MEDIUM,
        status: LeadStatus.NEW,
        notes: 'Registry assistance for plot purchase.',
      },
    ];

    for (const l of leadSamples) {
      const exists = await this.leadsModel
        .findOne({ phone: l.phone, enquiryType: l.enquiryType })
        .exec();
      if (!exists) await this.leadsModel.create(l);
    }

    this.logger.log(
      `JWB demo ready — props +${createdProps}, seller seller@jwb.in / Seller@123, buyer buyer@jwb.in / Buyer@123`,
    );
  }
}
