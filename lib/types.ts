export interface EmailAddress {
  name: string;
  address: string;
}

export interface Recipient {
  emailAddress: EmailAddress;
}

export interface EmailBody {
  contentType: "text" | "html";
  content: string;
}

export interface EmailMessage {
  id: string;
  subject: string;
  bodyPreview: string;
  body?: EmailBody;
  from: Recipient;
  toRecipients: Recipient[];
  ccRecipients?: Recipient[];
  receivedDateTime: string;
  hasAttachments: boolean;
  isRead: boolean;
  importance: "low" | "normal" | "high";
}

export interface MailFolder {
  id: string;
  displayName: string;
  totalItemCount: number;
  unreadItemCount: number;
}

export interface Attachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
  isInline: boolean;
  "@odata.type": string;
  contentBytes?: string;
}

export interface EmailFilters {
  folderId?: string;
  dateFrom?: string;
  dateTo?: string;
  sender?: string;
  receiver?: string;
  hasAttachments?: boolean;
  page?: number;
}

export interface EmailListResponse {
  emails: EmailMessage[];
  totalCount?: number;
  nextPage: boolean;
}

export interface FoldersResponse {
  folders: MailFolder[];
}

export interface AttachmentsResponse {
  attachments: Attachment[];
}

export interface GraphUser {
  id: string;
  displayName: string;
  mail: string | null;
  userPrincipalName: string;
}
