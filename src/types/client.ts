import type { Timestamp } from 'firebase/firestore';

export const BENEFIT_CATEGORIES = [
  'Aposentadoria - Rural',
  'Aposentadoria - Urbana',
  'Aposentadoria - Professor',
  'Salário Materno - Rural',
  'Salário Materno - Urbano',
  'Pensão por Morte - Urbano',
  'Pensão por Morte - Rural',
  'Auxilio Doença - Rural',
  'Auxilio Doença - Urbano',
  'BPC LOAS - Deficiente',
  'Amparo ao Idoso',
  'Outros',
] as const;

export type BenefitCategory = (typeof BENEFIT_CATEGORIES)[number];

export const MARITAL_STATUSES = [
  '',
  'Solteiro(a)',
  'Casado(a)',
  'Divorciado(a)',
  'Viúvo(a)',
  'União Estável',
  'Separado(a)',
] as const;

export type MaritalStatus = (typeof MARITAL_STATUSES)[number];

export const GENDERS = ['', 'Feminino', 'Masculino', 'Outro'] as const;

export type Gender = (typeof GENDERS)[number];

export const BRAZILIAN_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

export interface ClientFormData {
  // Dados pessoais
  fullName: string;
  cpfCnpj: string;
  rg: string;
  maritalStatus: MaritalStatus;
  birthDate: string;
  gender: Gender;
  // Endereço
  zipCode: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: string;
  // Contato
  phone: string;
  mobile: string;
  email: string;
  // Informações adicionais
  benefitCategory: BenefitCategory;
  entryDate: string;
  broker: string;
  notes: string;
  // Cofre INSS (opcional e nunca salvo em texto puro)
  inssPasswordInput?: string;
  removeInssCredential?: boolean;
}

export interface ClientRecord {
  id: string;
  fullName: string;
  cpfCnpj: string;
  cpfNormalized: string;
  rg: string;
  maritalStatus: MaritalStatus;
  birthDate: string;
  birthMonth: number;
  gender: Gender;
  zipCode: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: string;
  phone: string;
  mobile: string;
  email: string;
  benefitCategory: BenefitCategory;
  entryDate: string;
  broker: string;
  notes: string;
  hasInssCredential: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy: string;
  updatedBy: string;
}

export interface EncryptedVaultPayload {
  ciphertext: string;
  iv: string;
  salt: string;
  algorithm: 'AES-GCM-256';
  updatedAt?: Timestamp | null;
  updatedBy: string;
}

export interface ClientHistoryEntry {
  id: string;
  action: 'create' | 'update' | 'vault_update' | 'vault_delete';
  summary: string;
  changedFields: string[];
  actorUid: string;
  actorEmail: string;
  createdAt?: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'advogado';
  createdAt?: Timestamp | null;
  createdBy: string;
}

export interface BenefitCountReportItem {
  category: BenefitCategory;
  count: number;
}
