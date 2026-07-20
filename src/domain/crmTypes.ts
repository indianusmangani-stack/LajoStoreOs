/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LeadStatus = "New" | "Contacted" | "Qualified" | "Proposal" | "Won" | "Lost";
export type LeadPriority = "Low" | "Medium" | "High" | "Critical";
export type LeadSource = "Website" | "Referral" | "In-Store Inquiry" | "Trade Show" | "Cold Outreach" | "Campaign";

export interface LeadEntity {
  id: string; // UUID Primary Key
  tenantId: string;
  branchId: string;
  name: string;
  businessName?: string;
  mobile: string;
  email?: string;
  source: LeadSource;
  status: LeadStatus;
  priority: LeadPriority;
  assignedToUserId?: string;
  notes?: string;
  followUpScheduledAt?: string;
  convertedCustomerId?: string; // Links to Identity/Profile on Conversion
  version: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityStatus = "Discovery" | "Proposal_Sent" | "Negotiation" | "Closed_Won" | "Closed_Lost";

export interface OpportunityEntity {
  id: string; // UUID Primary Key
  leadId: string;
  customerId?: string; // Links to Customer Identity/Profile
  tenantId: string;
  title: string;
  dealSize: number; // Value in INR
  status: OpportunityStatus;
  closingDate?: string; // YYYY-MM-DD
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmNoteEntity {
  id: string; // UUID Primary Key
  customerId?: string; // Links to Customer Identity
  leadId?: string; // Links to Lead
  tenantId: string;
  authorName: string;
  noteText: string;
  isSystemGenerated: boolean;
  createdAt: string;
}

export type FollowUpStatus = "Pending" | "Completed" | "Missed";

export interface FollowUpTaskEntity {
  id: string; // UUID Primary Key
  customerId?: string;
  leadId?: string;
  tenantId: string;
  title: string;
  description?: string;
  dueDate: string; // ISO date or YYYY-MM-DD
  status: FollowUpStatus;
  assignedTo: string;
  createdAt: string;
  completedAt?: string;
}

export type SupportCategory = "Billing" | "Product Quality" | "Delivery" | "General" | "System Bug";
export type SupportPriority = "Low" | "Medium" | "High";
export type SupportStatus = "Open" | "In Progress" | "Resolved";

export interface CrmSupportTicketEntity {
  id: string; // UUID
  customerId: string; // References Customer Identity
  tenantId: string;
  category: SupportCategory;
  subject: string;
  description: string;
  priority: SupportPriority;
  status: SupportStatus;
  assignedAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export type FeedbackCategory = "Suggestion" | "Complaint" | "Inquiry" | "General";

export interface CrmFeedbackEntity {
  id: string; // UUID Primary Key
  customerId: string; // References Customer Identity
  tenantId: string;
  rating: number; // 1 to 5
  feedbackText: string;
  npsScore: number; // 0 to 10
  category: FeedbackCategory;
  status: "Pending" | "Reviewed" | "Flagged";
  reviewerName?: string;
  reviewerNotes?: string;
  createdAt: string;
}

export type CampaignType = "Broadcast" | "Targeted" | "Triggered";
export type CampaignStatus = "Draft" | "Scheduled" | "Sent" | "Cancelled";
export type CommunicationChannel = "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "IN_APP";

export interface CampaignEntity {
  id: string; // UUID
  tenantId: string;
  name: string;
  type: CampaignType;
  audienceSegment: string; // e.g. "VIP", "Wholesale", "Retail", "All"
  scheduledAt?: string;
  status: CampaignStatus;
  couponId?: string; // Optional Coupon link
  templateCode: string; // Template in Platform Service
  communicationChannel: CommunicationChannel;
  metrics: {
    sent: number;
    opened: number;
    clicked: number;
  };
  createdAt: string;
  sentAt?: string;
}

export interface CrmCouponEntity {
  id: string;
  code: string;
  description: string;
  discountValue: number;
  discountType: "Percentage" | "Fixed";
  expiryDate: string;
  isActive: boolean;
}

export interface CrmGiftCardEntity {
  id: string;
  code: string;
  balance: number;
  initialValue: number;
  customerId?: string; // Assigned to customer
  expiryDate: string;
  isActive: boolean;
}

export interface CrmReferralPromoEntity {
  id: string;
  referrerId: string;
  refereeEmailOrMobile: string;
  status: "Pending" | "Joined" | "RewardPending" | "Completed";
  bonusPoints: number;
  createdAt: string;
}
