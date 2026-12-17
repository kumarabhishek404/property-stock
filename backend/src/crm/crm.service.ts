import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { getDocId } from '../common/mongoose/document-id';
import {
  ContactDocument,
  ContactRequest,
  ContactStatus,
} from './entities/contact.entity';
import { Lead, LeadDocument, LeadStatus } from './entities/lead.entity';
import {
  CreateContactDto,
  CreateLeadDto,
  UpdateContactDto,
  UpdateLeadDto,
} from './dto/crm.dto';

@Injectable()
export class CrmService {
  constructor(
    @InjectModel(ContactRequest.name)
    private readonly contactsModel: Model<ContactDocument>,
    @InjectModel(Lead.name)
    private readonly leadsModel: Model<LeadDocument>,
  ) {}

  async createContact(dto: CreateContactDto) {
    const doc = await this.contactsModel.create({
      name: dto.name.trim(),
      mobile: dto.mobile.trim(),
      email: dto.email?.trim(),
      subject: dto.subject?.trim(),
      message: dto.message.trim(),
      category: dto.category?.trim() || 'general',
      status: ContactStatus.NEW,
    });
    return this.toContact(doc);
  }

  async findAllContacts() {
    const docs = await this.contactsModel.find().sort({ createdAt: -1 }).exec();
    return docs.map((d) => this.toContact(d));
  }

  async updateContact(id: string, dto: UpdateContactDto) {
    const doc = await this.contactsModel.findById(id).exec();
    if (!doc) throw new NotFoundException('Contact not found');
    if (dto.status !== undefined) doc.status = dto.status;
    if (dto.assignedToId !== undefined) doc.assignedToId = dto.assignedToId;
    if (dto.internalNotes !== undefined) doc.internalNotes = dto.internalNotes;
    await doc.save();
    return this.toContact(doc);
  }

  async convertContactToLead(id: string) {
    const contact = await this.contactsModel.findById(id).exec();
    if (!contact) throw new NotFoundException('Contact not found');

    const lead = await this.leadsModel.create({
      name: contact.name,
      phone: contact.mobile,
      email: contact.email,
      enquiryType: contact.category || 'contact',
      source: 'contact_form',
      notes: contact.message,
      status: LeadStatus.NEW,
    });

    contact.leadId = getDocId(lead);
    contact.status = ContactStatus.IN_PROGRESS;
    await contact.save();

    return {
      contact: this.toContact(contact),
      lead: this.toLead(lead),
    };
  }

  async createLead(dto: CreateLeadDto) {
    const doc = await this.leadsModel.create({
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      email: dto.email?.trim(),
      enquiryType: dto.enquiryType,
      source: dto.source || 'manual',
      propertyId: dto.propertyId,
      location: dto.location,
      priority: dto.priority,
      notes: dto.notes,
      status: LeadStatus.NEW,
    });
    return this.toLead(doc);
  }

  async findAllLeads() {
    const docs = await this.leadsModel.find().sort({ createdAt: -1 }).exec();
    return docs.map((d) => this.toLead(d));
  }

  async updateLead(id: string, dto: UpdateLeadDto) {
    const doc = await this.leadsModel.findById(id).exec();
    if (!doc) throw new NotFoundException('Lead not found');
    if (dto.status !== undefined) doc.status = dto.status;
    if (dto.priority !== undefined) doc.priority = dto.priority;
    if (dto.assignedToId !== undefined) doc.assignedToId = dto.assignedToId;
    if (dto.notes !== undefined) doc.notes = dto.notes;
    if (dto.nextFollowUpAt !== undefined) {
      doc.nextFollowUpAt = dto.nextFollowUpAt
        ? new Date(dto.nextFollowUpAt)
        : undefined;
    }
    await doc.save();
    return this.toLead(doc);
  }

  async countNewContactsToday() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return this.contactsModel.countDocuments({ createdAt: { $gte: start } });
  }

  async countOpenContacts() {
    return this.contactsModel.countDocuments({
      status: {
        $in: [
          ContactStatus.NEW,
          ContactStatus.OPEN,
          ContactStatus.IN_PROGRESS,
          ContactStatus.WAITING,
        ],
      },
    });
  }

  async countOpenLeads() {
    return this.leadsModel.countDocuments({
      status: {
        $nin: [LeadStatus.CONVERTED, LeadStatus.LOST, LeadStatus.CLOSED],
      },
    });
  }

  private toContact(doc: ContactDocument) {
    const plain = doc.toObject() as ContactRequest;
    plain.id = getDocId(doc);
    return plain;
  }

  private toLead(doc: LeadDocument) {
    const plain = doc.toObject() as Lead;
    plain.id = getDocId(doc);
    return plain;
  }
}
