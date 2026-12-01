import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from './entities/property.entity';
import { PropertyStatus, PropertyType } from '../common/enums';
import { UsersService } from '../users/users.service';

/** Open land, plots, farmland — not high-rise flats. */
export const LAND_IMAGES = {
  openField:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80',
  rollingHills:
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1600&q=80',
  farmland:
    'https://images.unsplash.com/photo-1560493676-04071c5fba47?auto=format&fit=crop&w=1600&q=80',
  goldenCrop:
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80',
  ruralRoad:
    'https://images.unsplash.com/photo-1444858291040-58f0b93d6b4d?auto=format&fit=crop&w=1600&q=80',
  mountainLand:
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
  emptyPlot:
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
  greenMeadow:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1600&q=80',
  agriRows:
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80',
  lakesideLand:
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
} as const;

type SampleProperty = Partial<Property> & { title: string };

@Injectable()
export class PropertiesSeed {
  private readonly logger = new Logger(PropertiesSeed.name);

  constructor(
    @InjectRepository(Property)
    private readonly propertiesRepo: Repository<Property>,
    private readonly usersService: UsersService,
  ) {}

  async seedIfEmpty() {
    const admin = await this.usersService.findByEmail('admin@propertystock.com');
    if (!admin) {
      this.logger.warn('Skipped property seed — admin user missing');
      return;
    }

    const samples: SampleProperty[] = [
      {
        title: 'Highway Frontage Plots, Jaipur Ring Road',
        description:
          'Clear-title residential plots with highway frontage on Jaipur’s expanding ring corridor. Ideal fractional jameen play — road access, marked boundaries, and strong plot appreciation potential.',
        type: PropertyType.LAND,
        city: 'Jaipur',
        state: 'Rajasthan',
        address: 'Ajmer Road Bypass, Ring Road Belt',
        pincode: '302026',
        totalValue: '18000000.00',
        availableValue: '18000000.00',
        minInvestment: '25000.00',
        expectedReturnPercent: '13.50',
        images: [
          LAND_IMAGES.openField,
          LAND_IMAGES.ruralRoad,
          LAND_IMAGES.emptyPlot,
          LAND_IMAGES.rollingHills,
        ],
        areaSqft: '10800.00',
        amenities: [
          'Clear title',
          'Road access',
          'Marked boundaries',
          'Electricity nearby',
        ],
        status: PropertyStatus.LISTED,
        listedById: admin.id,
      },
      {
        title: 'Farmland Parcel, Nashik Wine Belt',
        description:
          'Fertile agricultural jameen in Nashik’s wine country. Own a share of productive farmland with irrigation access — built for long-term land value, not apartment rentals.',
        type: PropertyType.LAND,
        city: 'Nashik',
        state: 'Maharashtra',
        address: 'Gangapur Road outskirts',
        pincode: '422222',
        totalValue: '9500000.00',
        availableValue: '9500000.00',
        minInvestment: '20000.00',
        expectedReturnPercent: '12.00',
        images: [
          LAND_IMAGES.farmland,
          LAND_IMAGES.goldenCrop,
          LAND_IMAGES.agriRows,
          LAND_IMAGES.greenMeadow,
        ],
        areaSqft: '43560.00',
        amenities: [
          'Irrigation access',
          'Fertile soil',
          'Farm road',
          'Water source',
        ],
        status: PropertyStatus.LISTED,
        listedById: admin.id,
      },
      {
        title: 'Gated Plot Layout, Hosur Corridor',
        description:
          'DTCP-friendly gated plot layout on the Bengaluru–Hosur growth belt. Fractional ownership of plotted land with compound wall, internal roads, and ready site development.',
        type: PropertyType.LAND,
        city: 'Hosur',
        state: 'Tamil Nadu',
        address: 'SIPCOT Belt, Hosur Road',
        pincode: '635126',
        totalValue: '22000000.00',
        availableValue: '22000000.00',
        minInvestment: '30000.00',
        expectedReturnPercent: '14.25',
        images: [
          LAND_IMAGES.greenMeadow,
          LAND_IMAGES.mountainLand,
          LAND_IMAGES.lakesideLand,
          LAND_IMAGES.openField,
        ],
        areaSqft: '15000.00',
        amenities: [
          'Gated layout',
          'Internal roads',
          'Compound wall',
          'Water connection',
          'Street lights',
        ],
        status: PropertyStatus.LISTED,
        listedById: admin.id,
      },
      {
        title: 'Hillside Acreage, Lonavala Foothills',
        description:
          'Scenic hillside land near Lonavala with panoramic views. A pure land asset for investors who prefer open plots and acreage over high-rise flats.',
        type: PropertyType.LAND,
        city: 'Lonavala',
        state: 'Maharashtra',
        address: 'Amby Valley Road belt',
        pincode: '410401',
        totalValue: '15000000.00',
        availableValue: '15000000.00',
        minInvestment: '40000.00',
        expectedReturnPercent: '11.75',
        images: [
          LAND_IMAGES.mountainLand,
          LAND_IMAGES.rollingHills,
          LAND_IMAGES.lakesideLand,
        ],
        areaSqft: '22000.00',
        amenities: ['Scenic views', 'Approach road', 'Clear survey'],
        status: PropertyStatus.LISTED,
        listedById: admin.id,
      },
    ];

    // Rebrand old building/flat seed rows in place (keeps FKs / investments)
    const legacyMap: Array<{ from: string; to: SampleProperty }> = [
      { from: 'Skyline Residences, Bandra West', to: samples[0] },
      { from: 'Tech Park Offices, Whitefield', to: samples[1] },
      { from: 'Greenfield Plots, Noida Extension', to: samples[2] },
      { from: 'Lakeview Apartments, Powai', to: samples[3] },
    ];

    for (const { from, to } of legacyMap) {
      const legacies = await this.propertiesRepo.find({ where: { title: from } });
      for (const [index, legacy] of legacies.entries()) {
        // First match takes the mapped land sample; extras become a unique land variant
        const payload =
          index === 0
            ? to
            : {
                ...to,
                title: `${to.title} (Parcel ${index + 1})`,
              };
        Object.assign(legacy, {
          ...payload,
          availableValue: legacy.availableValue,
          status: legacy.status,
          listedById: admin.id,
        });
        await this.propertiesRepo.save(legacy);
        this.logger.log(`Rebranded listing "${from}" → "${payload.title}"`);
      }
    }

    let created = 0;
    for (const sample of samples) {
      const existing = await this.propertiesRepo.findOne({
        where: { title: sample.title },
      });
      if (existing) {
        Object.assign(existing, {
          ...sample,
          availableValue: existing.availableValue,
          status: existing.status,
          listedById: admin.id,
        });
        await this.propertiesRepo.save(existing);
        continue;
      }
      await this.propertiesRepo.save(this.propertiesRepo.create(sample));
      created += 1;
    }

    if (created > 0) {
      this.logger.log(`Seeded ${created} land/plot listings`);
    } else {
      this.logger.log('Land/plot listings refreshed');
    }
  }
}
