import { Timestamp } from 'firebase/firestore';
import {
  BENEFIT_CATEGORIES,
  type BenefitCountReportItem,
  type ClientFormData,
  type ClientHistoryEntry,
  type ClientRecord,
  type EncryptedVaultPayload,
} from '../types/client';
import { encryptSecretWithPassphrase } from '../utils/cryptoVault';
import { extractBirthMonth, onlyDigits } from '../utils/formatters';

const DEMO_STORAGE_KEY = 'vc_advocacia_demo_store_v1';

interface DemoStoreState {
  clients: ClientRecord[];
  historyByClient: Record<string, ClientHistoryEntry[]>;
  vaultByClient: Record<string, EncryptedVaultPayload>;
}

function makeSyntheticCpf(nineDigits: string): { formatted: string; normalized: string } {
  const digits = nineDigits.slice(0, 9).split('').map(Number);
  let sum = digits.reduce((acc, d, i) => acc + d * (10 - i), 0);
  let d1 = (sum * 10) % 11;
  if (d1 === 10) d1 = 0;
  digits.push(d1);

  sum = digits.reduce((acc, d, i) => acc + d * (11 - i), 0);
  let d2 = (sum * 10) % 11;
  if (d2 === 10) d2 = 0;
  digits.push(d2);

  const normalized = digits.join('');
  const formatted = `${normalized.slice(0, 3)}.${normalized.slice(3, 6)}.${normalized.slice(6, 9)}-${normalized.slice(9, 11)}`;
  return { formatted, normalized };
}

function buildInitialDemoData(): DemoStoreState {
  const now = new Date();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const currentYear = now.getFullYear();

  const seeds: Array<{
    id: string;
    cpfSeed: string;
    fullName: string;
    rg: string;
    maritalStatus: ClientRecord['maritalStatus'];
    birthDate: string;
    gender: ClientRecord['gender'];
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
    benefitCategory: ClientRecord['benefitCategory'];
    entryDate: string;
    broker: string;
    notes: string;
  }> = [
    {
      id: 'demo-cli-001',
      cpfSeed: '418293051',
      fullName: 'Maria Aparecida da Silva (Fictício)',
      rg: '24.819.302-1',
      maritalStatus: 'Casado(a)',
      birthDate: `1961-${currentMonth}-14`,
      gender: 'Feminino',
      zipCode: '14801-210',
      street: 'Rua dos Lavradores',
      number: '412',
      neighborhood: 'Vila Nova',
      complement: 'Casa',
      city: 'Araraquara',
      state: 'SP',
      phone: '(16) 3322-4100',
      mobile: '(16) 99124-8810',
      email: 'maria.silva.exemplo@email.com',
      benefitCategory: 'Aposentadoria - Rural',
      entryDate: `${currentYear}-${currentMonth}-02`,
      broker: 'Carlos Alberto',
      notes: 'Documentação de atividade rural em regime de economia familiar conferida. Exemplo demonstrativo.',
    },
    {
      id: 'demo-cli-002',
      cpfSeed: '529104832',
      fullName: 'José Carlos Ferreira (Fictício)',
      rg: '19.405.118-4',
      maritalStatus: 'Divorciado(a)',
      birthDate: '1958-09-22',
      gender: 'Masculino',
      zipCode: '01310-100',
      street: 'Av. Paulista',
      number: '890',
      neighborhood: 'Bela Vista',
      complement: 'Apto 34',
      city: 'São Paulo',
      state: 'SP',
      phone: '',
      mobile: '(11) 98441-2093',
      email: 'jose.ferreira.exemplo@email.com',
      benefitCategory: 'Aposentadoria - Urbana',
      entryDate: `${currentYear}-01-18`,
      broker: 'Atendimento Direto',
      notes: 'CNIS revisado com vínculos urbanos completos. Exemplo demonstrativo.',
    },
    {
      id: 'demo-cli-003',
      cpfSeed: '637481920',
      fullName: 'Ana Lúcia Nogueira (Fictício)',
      rg: '31.772.904-8',
      maritalStatus: 'Casado(a)',
      birthDate: `1969-${currentMonth}-25`,
      gender: 'Feminino',
      zipCode: '13015-082',
      street: 'Rua Barão de Jaguara',
      number: '1150',
      neighborhood: 'Centro',
      complement: 'Bloco B',
      city: 'Campinas',
      state: 'SP',
      phone: '(19) 3241-7700',
      mobile: '(19) 99702-3311',
      email: 'ana.nogueira.exemplo@email.com',
      benefitCategory: 'Aposentadoria - Professor',
      entryDate: `${currentYear}-${currentMonth}-01`,
      broker: 'Fernanda Dias',
      notes: 'Certidões de tempo de magistério anexadas ao prontuário. Exemplo demonstrativo.',
    },
    {
      id: 'demo-cli-004',
      cpfSeed: '745820193',
      fullName: 'Luciana Pereira Costa (Fictício)',
      rg: '42.190.553-0',
      maritalStatus: 'União Estável',
      birthDate: '1994-04-09',
      gender: 'Feminino',
      zipCode: '38400-128',
      street: 'Rua Goiás',
      number: '275',
      neighborhood: 'Centro',
      complement: '',
      city: 'Uberlândia',
      state: 'MG',
      phone: '',
      mobile: '(34) 99210-6542',
      email: 'luciana.costa.exemplo@email.com',
      benefitCategory: 'Salário Materno - Rural',
      entryDate: `${currentYear}-02-11`,
      broker: 'Carlos Alberto',
      notes: 'Certidão de nascimento e autodeclaração rural organizadas.',
    },
    {
      id: 'demo-cli-005',
      cpfSeed: '851293746',
      fullName: 'Antônia Oliveira Santos (Fictício)',
      rg: '15.902.411-7',
      maritalStatus: 'Viúvo(a)',
      birthDate: '1954-11-03',
      gender: 'Feminino',
      zipCode: '30130-003',
      street: 'Av. Afonso Pena',
      number: '1540',
      neighborhood: 'Boa Viagem',
      complement: 'Sala 12',
      city: 'Belo Horizonte',
      state: 'MG',
      phone: '(31) 3221-8890',
      mobile: '(31) 98831-0492',
      email: '',
      benefitCategory: 'Pensão por Morte - Urbano',
      entryDate: `${currentYear}-03-07`,
      broker: 'Atendimento Direto',
      notes: 'Documentos civis e comprovantes de dependência econômica conferidos.',
    },
    {
      id: 'demo-cli-006',
      cpfSeed: '962401835',
      fullName: 'Marcos Vinícius Almeida (Fictício)',
      rg: '38.614.209-5',
      maritalStatus: 'Solteiro(a)',
      birthDate: '1983-07-19',
      gender: 'Masculino',
      zipCode: '80010-010',
      street: 'Rua XV de Novembro',
      number: '620',
      neighborhood: 'Centro',
      complement: 'Apto 51',
      city: 'Curitiba',
      state: 'PR',
      phone: '',
      mobile: '(41) 99518-7740',
      email: 'marcos.almeida.exemplo@email.com',
      benefitCategory: 'Auxilio Doença - Urbano',
      entryDate: `${currentYear}-02-24`,
      broker: 'Fernanda Dias',
      notes: 'Laudos médicos e exames recentes protocolados.',
    },
    {
      id: 'demo-cli-007',
      cpfSeed: '314759268',
      fullName: 'Beatriz Souza Lima (Fictício)',
      rg: '48.203.817-2',
      maritalStatus: 'Solteiro(a)',
      birthDate: '2001-05-30',
      gender: 'Feminino',
      zipCode: '40020-000',
      street: 'Av. Sete de Setembro',
      number: '310',
      neighborhood: 'Dois de Julho',
      complement: 'Casa B',
      city: 'Salvador',
      state: 'BA',
      phone: '',
      mobile: '(71) 99304-1129',
      email: 'beatriz.lima.exemplo@email.com',
      benefitCategory: 'BPC LOAS - Deficiente',
      entryDate: `${currentYear}-${currentMonth}-03`,
      broker: 'Atendimento Direto',
      notes: 'CadÚnico atualizado e avaliação social em andamento.',
    },
    {
      id: 'demo-cli-008',
      cpfSeed: '274910583',
      fullName: 'Sebastião Gomes da Rocha (Fictício)',
      rg: '12.304.981-6',
      maritalStatus: 'Viúvo(a)',
      birthDate: `1952-${currentMonth}-08`,
      gender: 'Masculino',
      zipCode: '74015-020',
      street: 'Rua 4',
      number: '98',
      neighborhood: 'Setor Central',
      complement: '',
      city: 'Goiânia',
      state: 'GO',
      phone: '(62) 3212-5099',
      mobile: '(62) 98112-4470',
      email: '',
      benefitCategory: 'Amparo ao Idoso',
      entryDate: `${currentYear}-01-29`,
      broker: 'Carlos Alberto',
      notes: 'Comprovação de renda familiar e residência anexada.',
    },
  ];

  const clients: ClientRecord[] = [];
  const historyByClient: Record<string, ClientHistoryEntry[]> = {};

  seeds.forEach((seed, idx) => {
    const { formatted, normalized } = makeSyntheticCpf(seed.cpfSeed);
    const ts = Timestamp.fromMillis(Date.now() - idx * 86_400_000);
    clients.push({
      id: seed.id,
      fullName: seed.fullName,
      cpfCnpj: formatted,
      cpfNormalized: normalized,
      rg: seed.rg,
      maritalStatus: seed.maritalStatus,
      birthDate: seed.birthDate,
      birthMonth: extractBirthMonth(seed.birthDate),
      gender: seed.gender,
      zipCode: seed.zipCode,
      street: seed.street,
      number: seed.number,
      neighborhood: seed.neighborhood,
      complement: seed.complement,
      city: seed.city,
      state: seed.state,
      phone: seed.phone,
      mobile: seed.mobile,
      email: seed.email,
      benefitCategory: seed.benefitCategory,
      entryDate: seed.entryDate,
      broker: seed.broker,
      notes: seed.notes,
      hasInssCredential: false,
      createdAt: ts,
      updatedAt: ts,
      createdBy: 'demo-visitor',
      updatedBy: 'demo-visitor',
    });

    historyByClient[seed.id] = [
      {
        id: `hist-${seed.id}-1`,
        action: 'create',
        summary: `Registro demonstrativo criado (${seed.benefitCategory}).`,
        changedFields: ['fullName', 'cpfCnpj', 'benefitCategory'],
        actorUid: 'demo-visitor',
        actorEmail: 'visitante-demo@exemplo.local',
        createdAt: ts,
      },
    ];
  });

  return {
    clients,
    historyByClient,
    vaultByClient: {},
  };
}

let inMemoryFallback: DemoStoreState | null = null;

function reviveTimestamps(raw: DemoStoreState): DemoStoreState {
  const reviveTs = (v: unknown): Timestamp | null => {
    if (v && typeof v === 'object' && 'seconds' in v && typeof (v as { seconds: unknown }).seconds === 'number') {
      const obj = v as { seconds: number; nanoseconds?: number };
      return new Timestamp(obj.seconds, obj.nanoseconds ?? 0);
    }
    return null;
  };

  return {
    clients: raw.clients.map((c) => ({
      ...c,
      createdAt: reviveTs(c.createdAt) ?? Timestamp.now(),
      updatedAt: reviveTs(c.updatedAt) ?? Timestamp.now(),
    })),
    historyByClient: Object.fromEntries(
      Object.entries(raw.historyByClient).map(([cid, entries]) => [
        cid,
        entries.map((e) => ({
          ...e,
          createdAt: reviveTs(e.createdAt) ?? Timestamp.now(),
        })),
      ])
    ),
    vaultByClient: Object.fromEntries(
      Object.entries(raw.vaultByClient).map(([cid, v]) => [
        cid,
        {
          ...v,
          updatedAt: reviveTs(v.updatedAt) ?? Timestamp.now(),
        },
      ])
    ),
  };
}

function readDemoStore(): DemoStoreState {
  if (inMemoryFallback) return inMemoryFallback;
  try {
    const serialized = sessionStorage.getItem(DEMO_STORAGE_KEY);
    if (serialized) {
      const parsed = reviveTimestamps(JSON.parse(serialized) as DemoStoreState);
      inMemoryFallback = parsed;
      return parsed;
    }
  } catch {
    // Ignore storage restriction
  }
  const initial = buildInitialDemoData();
  writeDemoStore(initial);
  return initial;
}

function writeDemoStore(state: DemoStoreState): void {
  inMemoryFallback = state;
  try {
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage restriction
  }
}

export function getDemoClients(): ClientRecord[] {
  return [...readDemoStore().clients];
}

export function resetDemoStore(): ClientRecord[] {
  const fresh = buildInitialDemoData();
  writeDemoStore(fresh);
  return [...fresh.clients];
}

export function computeDemoBenefitReport(clients: ClientRecord[]): {
  items: BenefitCountReportItem[];
  total: number;
} {
  const counts = new Map<string, number>();
  BENEFIT_CATEGORIES.forEach((cat) => counts.set(cat, 0));
  clients.forEach((c) => {
    counts.set(c.benefitCategory, (counts.get(c.benefitCategory) ?? 0) + 1);
  });
  return {
    items: BENEFIT_CATEGORIES.map((category) => ({
      category,
      count: counts.get(category) ?? 0,
    })),
    total: clients.length,
  };
}

export async function demoCheckCpfExists(cpfRaw: string, excludeClientId?: string): Promise<boolean> {
  const normalized = onlyDigits(cpfRaw);
  if (!normalized) return false;
  const store = readDemoStore();
  return store.clients.some(
    (c) => c.cpfNormalized === normalized && c.id !== excludeClientId
  );
}

export async function demoCreateClient(
  form: ClientFormData,
  vaultPassphrase?: string
): Promise<ClientRecord[]> {
  const store = readDemoStore();
  const cpfNormalized = onlyDigits(form.cpfCnpj);

  if (store.clients.some((c) => c.cpfNormalized === cpfNormalized)) {
    throw new Error('Já existe um cliente demonstrativo cadastrado com este CPF/CNPJ.');
  }

  const hasSecret = Boolean(form.inssPasswordInput && form.inssPasswordInput.trim().length > 0);
  let encryptedVault: Awaited<ReturnType<typeof encryptSecretWithPassphrase>> | null = null;
  if (hasSecret) {
    if (!vaultPassphrase) {
      throw new Error('Informe a frase-chave do cofre para criptografar a senha do INSS.');
    }
    encryptedVault = await encryptSecretWithPassphrase(
      form.inssPasswordInput!.trim(),
      vaultPassphrase
    );
  }

  const id = `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const nowTs = Timestamp.now();
  const birthDate = form.birthDate.trim().slice(0, 10);

  const newClient: ClientRecord = {
    id,
    fullName: form.fullName.trim().slice(0, 160),
    cpfCnpj: form.cpfCnpj.trim().slice(0, 18),
    cpfNormalized,
    rg: form.rg.trim().slice(0, 30),
    maritalStatus: form.maritalStatus,
    birthDate,
    birthMonth: extractBirthMonth(birthDate),
    gender: form.gender,
    zipCode: form.zipCode.trim().slice(0, 10),
    street: form.street.trim().slice(0, 180),
    number: form.number.trim().slice(0, 20),
    neighborhood: form.neighborhood.trim().slice(0, 100),
    complement: form.complement.trim().slice(0, 120),
    city: form.city.trim().slice(0, 100),
    state: form.state.trim().toUpperCase().slice(0, 2),
    phone: form.phone.trim().slice(0, 20),
    mobile: form.mobile.trim().slice(0, 20),
    email: form.email.trim().slice(0, 160),
    benefitCategory: form.benefitCategory,
    entryDate: form.entryDate.trim().slice(0, 10),
    broker: form.broker.trim().slice(0, 120),
    notes: form.notes.trim().slice(0, 2000),
    hasInssCredential: hasSecret,
    createdAt: nowTs,
    updatedAt: nowTs,
    createdBy: 'demo-visitor',
    updatedBy: 'demo-visitor',
  };

  store.clients = [newClient, ...store.clients];
  store.historyByClient[id] = [
    {
      id: `hist-${Date.now()}`,
      action: 'create',
      summary: `Cadastro demonstrativo criado (${newClient.benefitCategory})${hasSecret ? ' com cofre criptografado' : ''}.`,
      changedFields: ['fullName', 'cpfCnpj', 'benefitCategory'],
      actorUid: 'demo-visitor',
      actorEmail: 'visitante-demo@exemplo.local',
      createdAt: nowTs,
    },
  ];
  if (encryptedVault) {
    store.vaultByClient[id] = {
      ...encryptedVault,
      updatedAt: nowTs,
      updatedBy: 'demo-visitor',
    };
  }

  writeDemoStore(store);
  return [...store.clients];
}

export async function demoUpdateClient(
  existing: ClientRecord,
  form: ClientFormData,
  vaultPassphrase?: string
): Promise<ClientRecord[]> {
  const store = readDemoStore();
  const cpfNormalized = onlyDigits(form.cpfCnpj);

  if (store.clients.some((c) => c.cpfNormalized === cpfNormalized && c.id !== existing.id)) {
    throw new Error('Já existe outro cliente demonstrativo cadastrado com este CPF/CNPJ.');
  }

  const newPassword = form.inssPasswordInput?.trim() ?? '';
  const shouldUpdateVault = newPassword.length > 0;
  const shouldDeleteVault = Boolean(form.removeInssCredential) && !shouldUpdateVault;

  let encryptedVault: Awaited<ReturnType<typeof encryptSecretWithPassphrase>> | null = null;
  if (shouldUpdateVault) {
    if (!vaultPassphrase) {
      throw new Error('Informe a frase-chave do cofre para criptografar a nova senha do INSS.');
    }
    encryptedVault = await encryptSecretWithPassphrase(newPassword, vaultPassphrase);
  }

  const nowTs = Timestamp.now();
  const birthDate = form.birthDate.trim().slice(0, 10);
  const nextHasInssCredential = shouldDeleteVault
    ? false
    : shouldUpdateVault
      ? true
      : existing.hasInssCredential;

  const updated: ClientRecord = {
    ...existing,
    fullName: form.fullName.trim().slice(0, 160),
    cpfCnpj: form.cpfCnpj.trim().slice(0, 18),
    cpfNormalized,
    rg: form.rg.trim().slice(0, 30),
    maritalStatus: form.maritalStatus,
    birthDate,
    birthMonth: extractBirthMonth(birthDate),
    gender: form.gender,
    zipCode: form.zipCode.trim().slice(0, 10),
    street: form.street.trim().slice(0, 180),
    number: form.number.trim().slice(0, 20),
    neighborhood: form.neighborhood.trim().slice(0, 100),
    complement: form.complement.trim().slice(0, 120),
    city: form.city.trim().slice(0, 100),
    state: form.state.trim().toUpperCase().slice(0, 2),
    phone: form.phone.trim().slice(0, 20),
    mobile: form.mobile.trim().slice(0, 20),
    email: form.email.trim().slice(0, 160),
    benefitCategory: form.benefitCategory,
    entryDate: form.entryDate.trim().slice(0, 10),
    broker: form.broker.trim().slice(0, 120),
    notes: form.notes.trim().slice(0, 2000),
    hasInssCredential: nextHasInssCredential,
    updatedAt: nowTs,
    updatedBy: 'demo-visitor',
  };

  store.clients = store.clients.map((c) => (c.id === existing.id ? updated : c));

  if (encryptedVault) {
    store.vaultByClient[existing.id] = {
      ...encryptedVault,
      updatedAt: nowTs,
      updatedBy: 'demo-visitor',
    };
  } else if (shouldDeleteVault) {
    delete store.vaultByClient[existing.id];
  }

  const prevHist = store.historyByClient[existing.id] ?? [];
  store.historyByClient[existing.id] = [
    {
      id: `hist-${Date.now()}`,
      action: 'update',
      summary: 'Cadastro demonstrativo atualizado localmente.',
      changedFields: ['Dados atualizados'],
      actorUid: 'demo-visitor',
      actorEmail: 'visitante-demo@exemplo.local',
      createdAt: nowTs,
    },
    ...prevHist,
  ];

  writeDemoStore(store);
  return [...store.clients];
}

export async function demoDeleteClient(clientId: string): Promise<ClientRecord[]> {
  const store = readDemoStore();
  store.clients = store.clients.filter((c) => c.id !== clientId);
  delete store.historyByClient[clientId];
  delete store.vaultByClient[clientId];
  writeDemoStore(store);
  return [...store.clients];
}

export async function demoFetchHistory(clientId: string): Promise<ClientHistoryEntry[]> {
  const store = readDemoStore();
  return store.historyByClient[clientId] ?? [];
}

export async function demoFetchVault(clientId: string): Promise<EncryptedVaultPayload | null> {
  const store = readDemoStore();
  return store.vaultByClient[clientId] ?? null;
}
