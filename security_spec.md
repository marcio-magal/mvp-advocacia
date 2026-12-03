# Security Specification & Payload-First TDD (`mvp-advocacia`)

## 1. Data Invariants
1. **Acesso Estrito Administrativo**: Nenhuma coleção de clientes, índices de CPF, cofres criptografados ou histórico pode ser lida ou gravada por usuários anônimos, não verificados (`email_verified == false`) ou fora da lista de administradores autorizados.
2. **Isolamento de Credenciais (PII & Segredos)**: A credencial do INSS jamais é armazenada em texto puro nem no documento principal `/clients/{clientId}`. Quando necessária, fica isolada em `/clients/{clientId}/vault/inss` exclusivamente como texto cifrado (`AES-GCM-256` com `PBKDF2` no navegador, sem chave persistida no banco).
3. **Unicidade de CPF/CNPJ**: Todo cliente deve possuir um registro correspondente em `/cpfIndex/{cpfNormalized}` apontando para seu `clientId`. Sobrescritas de `/cpfIndex/{cpfNormalized}` são bloqueadas por regra (`allow update: if false`).
4. **Integridade Temporal e Imutabilidade**: `createdAt` e `createdBy` são imutáveis após a criação e devem corresponder a `request.time` e `request.auth.uid`. `updatedAt` deve corresponder a `request.time`.
5. **Trilha de Auditoria Imutável**: Documentos em `/clients/{clientId}/history/{historyId}` só podem ser criados (nunca editados ou excluídos por usuários comuns; limpeza total permitida apenas ao excluir o cliente pelo administrador).

## 2. The "Dirty Dozen" Payloads (Adversarial Test Matrix)
1. **Unauthenticated Client Read/Write**: Visitante não autenticado tenta `get`/`list`/`create` em `/clients`. Esperado: `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: Usuário com `email_verified: false` tentando ler `/clients` mesmo com e-mail igual ao admin. Esperado: `PERMISSION_DENIED`.
3. **Non-Admin Authenticated User**: Usuário Google comum (`email_verified: true`, fora de `/admins`) tentando listar `/clients`. Esperado: `PERMISSION_DENIED`.
4. **Shadow Field Injection on Client Create**: Admin tenta criar `/clients/{id}` com campo fantasma `isSuperAdmin: true`. Esperado: `PERMISSION_DENIED` (`hasOnly` bloqueia).
5. **Client-Forged Timestamp**: Admin tenta gravar `createdAt` no passado/futuro diferente de `request.time`. Esperado: `PERMISSION_DENIED`.
6. **Impersonated `createdBy`**: Admin A tenta criar `/clients/{id}` com `createdBy` de outro UID. Esperado: `PERMISSION_DENIED`.
7. **Invalid Benefit Category**: Admin tenta criar cliente com `benefitCategory: "Categoria Inventada"`. Esperado: `PERMISSION_DENIED`.
8. **ID Poisoning (>128 chars or invalid chars)**: Escrita em `/clients/bad$id..or..too..long`. Esperado: `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB Notes)**: Admin tenta salvar `notes` com 5.000 caracteres (>2000). Esperado: `PERMISSION_DENIED`.
10. **Immutable `createdAt` / `createdBy` Tampering on Update**: Admin tenta alterar `createdAt` ou `createdBy` de um cliente existente. Esperado: `PERMISSION_DENIED`.
11. **Duplicate CPF Overwrite**: Tentativa de sobrescrever `/cpfIndex/{cpfNormalized}` existente via `update`. Esperado: `PERMISSION_DENIED`.
12. **Plaintext Password Injection in Vault or History Tampering**: Tentativa de gravar campo `password` em `/clients/{id}/vault/inss` ou editar `/clients/{id}/history/{hid}`. Esperado: `PERMISSION_DENIED`.
