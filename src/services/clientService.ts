import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  BENEFIT_CATEGORIES,
  type AdminUserRecord,
  type BenefitCountReportItem,
  type ClientFormData,
  type ClientHistoryEntry,
  type ClientRecord,
  type EncryptedVaultPayload,
} from '../types/client';
import { encryptSecretWithPassphrase } from '../utils/cryptoVault';
import { extractBirthMonth, onlyDigits } from '../utils/formatters';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'marxiosmagal@gmail.com';

const FIELD_LABELS: Record<string, string> = {
  fullName: 'Nome completo',
  cpfCnpj: 'CPF/CNPJ',
  rg: 'RG',
  maritalStatus: 'Estado civil',
  birthDate: 'Data de nascimento',
  gender: 'Sexo',
  zipCode: 'CEP',
  street: 'Endereço',
  number: 'Número',
  neighborhood: 'Bairro',
  complement: 'Complemento',
  city: 'Cidade',
  state: 'UF',
  phone: 'Telefone',
  mobile: 'Celular',
  email: 'E-mail',
  benefitCategory: 'Benefício',
  entryDate: 'Data de entrada',
  broker: 'Corretor',
  notes: 'Observações',
  hasInssCredential: 'Cofre INSS',
};

export async function checkIsAuthorizedAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export function subscribeClients(
  onData: (clients: ClientRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const currentUser = auth.currentUser;
  const isBootstrap = currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

  const q = isBootstrap
    ? query(collection(db, 'clients'), orderBy('updatedAt', 'desc'))
    : query(
        collection(db, 'clients'),
        where('createdBy', '==', currentUser?.uid ?? '')
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: ClientRecord[] = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClientRecord, 'id'>),
        }))
        .sort((a, b) => {
          const timeA = a.updatedAt?.toMillis?.() ?? 0;
          const timeB = b.updatedAt?.toMillis?.() ?? 0;
          return timeB - timeA;
        });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'clients');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

/**
 * Reproduz a lógica COUNTIF / SUM da planilha original utilizando consultas diretas
 * de agregação no Cloud Firestore (getCountFromServer).
 */
export async function fetchBenefitCountsFromFirestore(): Promise<{
  items: BenefitCountReportItem[];
  total: number;
}> {
  const currentUser = auth.currentUser;
  const isBootstrap = currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

  try {
    if (isBootstrap) {
      const countPromises = BENEFIT_CATEGORIES.map(async (category) => {
        const q = query(
          collection(db, 'clients'),
          where('benefitCategory', '==', category)
        );
        const aggSnap = await getCountFromServer(q);
        return {
          category,
          count: aggSnap.data().count,
        };
      });

      const totalSnap = await getCountFromServer(collection(db, 'clients'));
      const items = await Promise.all(countPromises);

      return {
        items,
        total: totalSnap.data().count,
      };
    }

    const scopedQuery = query(
      collection(db, 'clients'),
      where('createdBy', '==', currentUser?.uid ?? '')
    );
    const snap = await getDocs(scopedQuery);
    const countsMap = new Map<string, number>();
    BENEFIT_CATEGORIES.forEach((cat) => countsMap.set(cat, 0));
    snap.docs.forEach((d) => {
      const cat = (d.data() as { benefitCategory?: string }).benefitCategory ?? 'Outros';
      countsMap.set(cat, (countsMap.get(cat) ?? 0) + 1);
    });
    return {
      items: BENEFIT_CATEGORIES.map((category) => ({
        category,
        count: countsMap.get(category) ?? 0,
      })),
      total: snap.size,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'clients');
  }
}

export async function checkCpfExists(cpfRaw: string, excludeClientId?: string): Promise<boolean> {
  const normalized = onlyDigits(cpfRaw);
  if (!normalized) return false;
  try {
    const idxSnap = await getDoc(doc(db, 'cpfIndex', normalized));
    if (!idxSnap.exists()) return false;
    const data = idxSnap.data() as { clientId?: string };
    return excludeClientId ? data.clientId !== excludeClientId : true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `cpfIndex/${normalized}`);
  }
}

function sanitizeClientPayload(form: ClientFormData) {
  const cpfNormalized = onlyDigits(form.cpfCnpj);
  const birthDate = form.birthDate.trim().slice(0, 10);
  const entryDate = form.entryDate.trim().slice(0, 10);

  return {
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
    entryDate,
    broker: form.broker.trim().slice(0, 120),
    notes: form.notes.trim().slice(0, 2000),
  };
}

export async function createClient(
  form: ClientFormData,
  vaultPassphrase?: string
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Usuário não autenticado.');

  const payload = sanitizeClientPayload(form);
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

  const clientRef = doc(collection(db, 'clients'));
  const cpfIndexRef = doc(db, 'cpfIndex', payload.cpfNormalized);
  const historyRef = doc(collection(db, 'clients', clientRef.id, 'history'));

  try {
    await runTransaction(db, async (tx) => {
      const existingCpf = await tx.get(cpfIndexRef);
      if (existingCpf.exists()) {
        throw new Error('DUPLICATE_CPF');
      }

      tx.set(clientRef, {
        ...payload,
        hasInssCredential: hasSecret,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
        updatedBy: user.uid,
      });

      tx.set(cpfIndexRef, {
        clientId: clientRef.id,
        createdAt: serverTimestamp(),
        createdBy: user.uid,
      });

      if (encryptedVault) {
        const vaultRef = doc(db, 'clients', clientRef.id, 'vault', 'inss');
        tx.set(vaultRef, {
          ...encryptedVault,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      }

      tx.set(historyRef, {
        action: 'create',
        summary: `Cadastro inicial criado (${payload.benefitCategory})${hasSecret ? ' com credencial protegida no cofre' : ''}.`,
        changedFields: ['fullName', 'cpfCnpj', 'benefitCategory'],
        actorUid: user.uid,
        actorEmail: user.email ?? 'admin',
        createdAt: serverTimestamp(),
      });
    });

    return clientRef.id;
  } catch (error) {
    if (error instanceof Error && error.message === 'DUPLICATE_CPF') {
      throw new Error('Já existe um cliente cadastrado com este CPF/CNPJ.');
    }
    handleFirestoreError(error, OperationType.CREATE, `clients/${clientRef.id}`);
  }
}

export async function updateClient(
  existing: ClientRecord,
  form: ClientFormData,
  vaultPassphrase?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Usuário não autenticado.');

  const payload = sanitizeClientPayload(form);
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

  const nextHasInssCredential = shouldDeleteVault
    ? false
    : shouldUpdateVault
      ? true
      : existing.hasInssCredential;

  const changedFields: string[] = [];
  (Object.keys(payload) as (keyof typeof payload)[]).forEach((key) => {
    if (key === 'cpfNormalized' || key === 'birthMonth') return;
    if (String(payload[key] ?? '') !== String(existing[key] ?? '')) {
      changedFields.push(FIELD_LABELS[key] ?? key);
    }
  });
  if (shouldUpdateVault) changedFields.push('Cofre INSS (atualizado)');
  if (shouldDeleteVault && existing.hasInssCredential) changedFields.push('Cofre INSS (removido)');

  const clientRef = doc(db, 'clients', existing.id);
  const oldCpfRef = doc(db, 'cpfIndex', existing.cpfNormalized);
  const newCpfRef = doc(db, 'cpfIndex', payload.cpfNormalized);
  const vaultRef = doc(db, 'clients', existing.id, 'vault', 'inss');
  const historyRef = doc(collection(db, 'clients', existing.id, 'history'));

  try {
    await runTransaction(db, async (tx) => {
      const cpfChanged = payload.cpfNormalized !== existing.cpfNormalized;
      if (cpfChanged) {
        const conflict = await tx.get(newCpfRef);
        if (conflict.exists() && conflict.data()?.clientId !== existing.id) {
          throw new Error('DUPLICATE_CPF');
        }
        tx.delete(oldCpfRef);
        tx.set(newCpfRef, {
          clientId: existing.id,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });
      }

      tx.update(clientRef, {
        ...payload,
        hasInssCredential: nextHasInssCredential,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });

      if (encryptedVault) {
        tx.set(vaultRef, {
          ...encryptedVault,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      } else if (shouldDeleteVault && existing.hasInssCredential) {
        tx.delete(vaultRef);
      }

      const summaryText =
        changedFields.length > 0
          ? `Campos atualizados: ${changedFields.slice(0, 6).join(', ')}${changedFields.length > 6 ? '…' : ''}.`
          : 'Revisão cadastral salva sem alterações estruturais.';

      tx.set(historyRef, {
        action: 'update',
        summary: summaryText.slice(0, 300),
        changedFields: changedFields.slice(0, 30),
        actorUid: user.uid,
        actorEmail: user.email ?? 'admin',
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'DUPLICATE_CPF') {
      throw new Error('Já existe outro cliente cadastrado com este CPF/CNPJ.');
    }
    handleFirestoreError(error, OperationType.UPDATE, `clients/${existing.id}`);
  }
}

export async function deleteClient(client: ClientRecord): Promise<void> {
  const clientPath = `clients/${client.id}`;
  try {
    const historySnap = await getDocs(collection(db, 'clients', client.id, 'history'));
    const batch = writeBatch(db);

    historySnap.docs.forEach((hDoc) => {
      batch.delete(hDoc.ref);
    });

    if (client.hasInssCredential) {
      batch.delete(doc(db, 'clients', client.id, 'vault', 'inss'));
    }

    batch.delete(doc(db, 'cpfIndex', client.cpfNormalized));
    batch.delete(doc(db, 'clients', client.id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, clientPath);
  }
}

export async function fetchClientVault(clientId: string): Promise<EncryptedVaultPayload | null> {
  const path = `clients/${clientId}/vault/inss`;
  try {
    const snap = await getDoc(doc(db, 'clients', clientId, 'vault', 'inss'));
    if (!snap.exists()) return null;
    return snap.data() as EncryptedVaultPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchClientHistory(clientId: string): Promise<ClientHistoryEntry[]> {
  const path = `clients/${clientId}/history`;
  try {
    const q = query(collection(db, 'clients', clientId, 'history'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ClientHistoryEntry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAuthorizedAdmins(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => ({
      uid: d.id,
      ...(d.data() as Omit<AdminUserRecord, 'uid'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAuthorizedAdmin(uid: string, email: string, name: string, role: 'admin' | 'advogado'): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Usuário não autenticado.');
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('UID inválido. Utilize apenas letras, números, hífen ou sublinhado.');
  }
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: email.trim().toLowerCase(),
      name: name.trim(),
      role,
      createdAt: serverTimestamp(),
      createdBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAuthorizedAdmin(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}
