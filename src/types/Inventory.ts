export interface Inventory {
  id: number;
  title: string;
  description?: string;
  category: Category;
  image?: string;
  isPublic: boolean;
  customId: string;
  createdBy: string;
  createdAt: string;
  tags: Tag[];
  customFields: CustomField[];
  items: Item[];
  createdByUser?: User;
  itemCount?: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface CustomField {
  id: number;
  name: string;
  description?: string;
  type: CustomFieldType;
  isDisplayed: boolean;
  inventoryId: number;
}

export enum CustomFieldType {
  SingleLineText = 0,
  MultiLineText = 1,
  Numeric = 2,
  DocumentImage = 3,
  Boolean = 4,
}

export interface Item {
  id: number;
  name: string;
  description?: string;
  inventoryId: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  customFieldValues: CustomFieldValue[];
  tags: Tag[];
  likes: number;
  isLiked?: boolean;
  inventory?: Inventory;
  createdByUser?: User;
}

export interface CustomFieldValue {
  id: number;
  value: string;
  customFieldId: number;
  itemId: number;
  customField?: CustomField;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isBlocked: boolean;
  isAdmin: boolean;
  lastLoginAt?: string;
}
