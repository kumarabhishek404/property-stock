import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PropertyStatus } from '../common/enums';
import { Property, PropertyDocument } from '../properties/entities/property.entity';
import { User, UserDocument } from '../users/entities/user.entity';
import {
  ListingRequest,
  ListingRequestDocument,
} from '../listing-requests/entities/listing-request.entity';
import { ListingRequestStatus } from '../common/enums';
import { CrmService } from '../crm/crm.service';
import {
  ContactDocument,
  ContactRequest,
} from '../crm/entities/contact.entity';
import { Lead, LeadDocument } from '../crm/entities/lead.entity';

type NamedCount = { key: string; label: string; count: number; value?: number };

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Property.name)
    private readonly propertiesModel: Model<PropertyDocument>,
    @InjectModel(User.name)
    private readonly usersModel: Model<UserDocument>,
    @InjectModel(ListingRequest.name)
    private readonly listingRequestsModel: Model<ListingRequestDocument>,
    @InjectModel(ContactRequest.name)
    private readonly contactsModel: Model<ContactDocument>,
    @InjectModel(Lead.name)
    private readonly leadsModel: Model<LeadDocument>,
    private readonly crmService: CrmService,
  ) {}

  private titleCase(value: string) {
    return String(value || 'unknown')
      .split(/[_\s-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  private monthKey(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  private monthLabel(key: string) {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(
      date,
    );
    return `${monthName} '${String(year).slice(-2)}`;
  }

  async getDashboard() {
    const [
      totalProperties,
      activeListings,
      draftProperties,
      soldProperties,
      totalUsers,
      pendingListingRequests,
      newContactsToday,
      openContacts,
      openLeads,
      recentProperties,
      recentUsers,
      pendingRequests,
    ] = await Promise.all([
      this.propertiesModel.countDocuments(),
      this.propertiesModel.countDocuments({ status: PropertyStatus.LISTED }),
      this.propertiesModel.countDocuments({ status: PropertyStatus.DRAFT }),
      this.propertiesModel.countDocuments({ status: PropertyStatus.SOLD }),
      this.usersModel.countDocuments(),
      this.listingRequestsModel.countDocuments({
        status: ListingRequestStatus.PENDING,
      }),
      this.crmService.countNewContactsToday(),
      this.crmService.countOpenContacts(),
      this.crmService.countOpenLeads(),
      this.propertiesModel.find().sort({ createdAt: -1 }).limit(8).exec(),
      this.usersModel.find().sort({ createdAt: -1 }).limit(6).exec(),
      this.listingRequestsModel
        .find({ status: ListingRequestStatus.PENDING })
        .sort({ createdAt: -1 })
        .limit(8)
        .exec(),
    ]);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const listingsThisMonth = await this.propertiesModel.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    const inventoryValue = (
      await this.propertiesModel.find({}, { totalValue: 1 }).exec()
    ).reduce((sum, p) => sum + (Number(p.totalValue) || 0), 0);

    return {
      stats: {
        totalProperties,
        activeListings,
        draftProperties,
        soldProperties,
        pendingApprovals: pendingListingRequests + draftProperties,
        pendingListingRequests,
        totalUsers,
        newEnquiriesToday: newContactsToday,
        openSupportTickets: openContacts,
        openLeads,
        listingsThisMonth,
        inventoryValue,
        // Modules not yet fully instrumented — keep honest zeros
        activeAssociates: 0,
        activePmsCustomers: 0,
        activePssSubscriptions: 0,
        constructionRequests: 0,
        legalEnquiries: 0,
        monthlyRevenue: 0,
      },
      pendingActions: [
        ...(pendingListingRequests > 0
          ? [
              {
                id: 'listing-approvals',
                label: `${pendingListingRequests} listing request(s) awaiting approval`,
                href: '/listing-requests',
                severity: 'high' as const,
              },
            ]
          : []),
        ...(draftProperties > 0
          ? [
              {
                id: 'draft-properties',
                label: `${draftProperties} draft propert(ies) need review`,
                href: '/properties?status=draft',
                severity: 'medium' as const,
              },
            ]
          : []),
        ...(openContacts > 0
          ? [
              {
                id: 'open-contacts',
                label: `${openContacts} open contact request(s)`,
                href: '/contacts',
                severity: 'medium' as const,
              },
            ]
          : []),
        ...(openLeads > 0
          ? [
              {
                id: 'open-leads',
                label: `${openLeads} open lead(s) in CRM`,
                href: '/leads',
                severity: 'medium' as const,
              },
            ]
          : []),
      ],
      activity: {
        recentProperties: recentProperties.map((p) => ({
          id: p.id ?? String(p._id),
          title: p.title,
          city: p.city,
          status: p.status,
          createdAt: p.createdAt,
        })),
        recentUsers: recentUsers.map((u) => ({
          id: u.id ?? String(u._id),
          name: u.name,
          email: u.email,
          role: u.role,
          createdAt: u.createdAt,
        })),
        pendingRequests: pendingRequests.map((r) => ({
          id: r.id ?? String(r._id),
          title: r.title,
          city: r.city,
          status: r.status,
          createdAt: r.createdAt,
        })),
      },
    };
  }

  async getAnalytics(rangeDays = 90) {
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - (rangeDays - 1));

    const [
      properties,
      users,
      leads,
      contacts,
      listingRequests,
      openContacts,
      openLeads,
      newContactsToday,
    ] = await Promise.all([
      this.propertiesModel
        .find(
          {},
          {
            title: 1,
            city: 1,
            type: 1,
            status: 1,
            listingType: 1,
            totalValue: 1,
            featured: 1,
            createdAt: 1,
          },
        )
        .sort({ createdAt: -1 })
        .exec(),
      this.usersModel.find({}, { role: 1, createdAt: 1 }).exec(),
      this.leadsModel.find().sort({ createdAt: -1 }).exec(),
      this.contactsModel.find().sort({ createdAt: -1 }).exec(),
      this.listingRequestsModel.find().sort({ createdAt: -1 }).exec(),
      this.crmService.countOpenContacts(),
      this.crmService.countOpenLeads(),
      this.crmService.countNewContactsToday(),
    ]);

    const countBy = <T>(
      items: T[],
      getKey: (item: T) => string,
      getValue?: (item: T) => number,
    ): NamedCount[] => {
      const map = new Map<string, { count: number; value: number }>();
      for (const item of items) {
        const key = getKey(item) || 'unknown';
        const current = map.get(key) || { count: 0, value: 0 };
        current.count += 1;
        current.value += getValue ? getValue(item) : 0;
        map.set(key, current);
      }
      return [...map.entries()]
        .map(([key, data]) => ({
          key,
          label: this.titleCase(key),
          count: data.count,
          value: data.value,
        }))
        .sort((a, b) => b.count - a.count || (b.value || 0) - (a.value || 0));
    };

    const inventoryValue = properties.reduce(
      (sum, p) => sum + (Number(p.totalValue) || 0),
      0,
    );
    const activeListings = properties.filter(
      (p) => p.status === PropertyStatus.LISTED,
    ).length;
    const draftProperties = properties.filter(
      (p) => p.status === PropertyStatus.DRAFT,
    ).length;
    const soldProperties = properties.filter(
      (p) => p.status === PropertyStatus.SOLD,
    ).length;
    const featuredCount = properties.filter((p) => Boolean(p.featured)).length;
    const pendingListingRequests = listingRequests.filter(
      (r) => r.status === ListingRequestStatus.PENDING,
    ).length;

    const propertiesInRange = properties.filter(
      (p) => p.createdAt && new Date(p.createdAt) >= since,
    );
    const leadsInRange = leads.filter(
      (l) => l.createdAt && new Date(l.createdAt) >= since,
    );
    const contactsInRange = contacts.filter(
      (c) => c.createdAt && new Date(c.createdAt) >= since,
    );
    const usersInRange = users.filter(
      (u) => u.createdAt && new Date(u.createdAt) >= since,
    );

    const monthKeys: string[] = [];
    const cursor = new Date(since.getFullYear(), since.getMonth(), 1);
    const endMonth = new Date();
    while (cursor <= endMonth) {
      monthKeys.push(this.monthKey(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const listingsByMonthMap = new Map(
      monthKeys.map((key) => [key, { listings: 0, value: 0, leads: 0, contacts: 0 }]),
    );
    for (const p of propertiesInRange) {
      const key = this.monthKey(new Date(p.createdAt));
      const bucket = listingsByMonthMap.get(key);
      if (!bucket) continue;
      bucket.listings += 1;
      bucket.value += Number(p.totalValue) || 0;
    }
    for (const l of leadsInRange) {
      const key = this.monthKey(new Date(l.createdAt));
      const bucket = listingsByMonthMap.get(key);
      if (bucket) bucket.leads += 1;
    }
    for (const c of contactsInRange) {
      const key = this.monthKey(new Date(c.createdAt));
      const bucket = listingsByMonthMap.get(key);
      if (bucket) bucket.contacts += 1;
    }

    const listingsByMonth = monthKeys.map((key) => {
      const bucket = listingsByMonthMap.get(key)!;
      return {
        key,
        label: this.monthLabel(key),
        listings: bucket.listings,
        value: bucket.value,
        leads: bucket.leads,
        contacts: bucket.contacts,
      };
    });

    const byCity = countBy(
      properties,
      (p) => (p.city || 'Unknown').trim() || 'Unknown',
      (p) => Number(p.totalValue) || 0,
    ).slice(0, 8);

    const topProperties = [...properties]
      .sort((a, b) => (Number(b.totalValue) || 0) - (Number(a.totalValue) || 0))
      .slice(0, 8)
      .map((p) => ({
        id: p.id ?? String(p._id),
        title: p.title,
        city: p.city,
        type: p.type,
        status: p.status,
        listingType: p.listingType || 'buy',
        totalValue: Number(p.totalValue) || 0,
        createdAt: p.createdAt,
      }));

    const recentLeads = leads.slice(0, 8).map((l) => ({
      id: l.id ?? String(l._id),
      name: l.name,
      phone: l.phone,
      enquiryType: l.enquiryType,
      status: l.status,
      priority: l.priority,
      source: l.source || '—',
      createdAt: l.createdAt,
    }));

    const recentContacts = contacts.slice(0, 8).map((c) => ({
      id: c.id ?? String(c._id),
      name: c.name,
      mobile: c.mobile,
      category: c.category,
      status: c.status,
      createdAt: c.createdAt,
    }));

    const convertedLeads = leads.filter((l) => l.status === 'converted').length;
    const leadConversionRate =
      leads.length > 0 ? Math.round((convertedLeads / leads.length) * 1000) / 10 : 0;

    return {
      rangeDays,
      generatedAt: new Date().toISOString(),
      summary: {
        totalProperties: properties.length,
        activeListings,
        draftProperties,
        soldProperties,
        featuredCount,
        inventoryValue,
        totalUsers: users.length,
        usersInRange: usersInRange.length,
        totalLeads: leads.length,
        openLeads,
        leadsInRange: leadsInRange.length,
        leadConversionRate,
        totalContacts: contacts.length,
        openContacts,
        contactsInRange: contactsInRange.length,
        newEnquiriesToday: newContactsToday,
        pendingListingRequests,
        listingsInRange: propertiesInRange.length,
        inventoryAddedInRange: propertiesInRange.reduce(
          (sum, p) => sum + (Number(p.totalValue) || 0),
          0,
        ),
      },
      charts: {
        listingsByMonth,
        propertiesByStatus: countBy(properties, (p) => p.status),
        propertiesByType: countBy(
          properties,
          (p) => p.type,
          (p) => Number(p.totalValue) || 0,
        ),
        propertiesByListingType: countBy(
          properties,
          (p) => p.listingType || 'buy',
        ),
        cities: byCity,
        usersByRole: countBy(users, (u) => u.role),
        leadsByStatus: countBy(leads, (l) => l.status),
        leadsByEnquiryType: countBy(leads, (l) => l.enquiryType || 'general'),
        contactsByStatus: countBy(contacts, (c) => c.status),
        contactsByCategory: countBy(contacts, (c) => c.category || 'general'),
        listingRequestsByStatus: countBy(listingRequests, (r) => r.status),
      },
      tables: {
        topCities: byCity,
        topProperties,
        recentLeads,
        recentContacts,
        pendingRequests: listingRequests
          .filter((r) => r.status === ListingRequestStatus.PENDING)
          .slice(0, 8)
          .map((r) => ({
            id: r.id ?? String(r._id),
            title: r.title,
            city: r.city,
            status: r.status,
            createdAt: r.createdAt,
          })),
      },
    };
  }
}
