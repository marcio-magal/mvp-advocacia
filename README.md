# Vasconcelos & Coutinho Advocacia — Sistema Institucional e Gestão Cadastral

Aplicação web desenvolvida em React, TypeScript, Tailwind CSS e Firebase (Authentication e Cloud Firestore) para substituir planilhas Excel com formulários VBA por uma plataforma moderna, organizada, segura e acessível.

## Problema identificado

O controle de clientes realizado em planilhas locais com macros VBA apresenta limitações de acesso simultâneo, risco de perda ou duplicidade de dados, dificuldade na geração de fichas impressas padronizadas, ausência de trilha de auditoria e vulnerabilidades no tratamento de informações pessoais sensíveis frente à LGPD.

## Público afetado

Advogados, equipe administrativa e de atendimento de escritórios com foco em Direito Previdenciário e Cível, bem como clientes que buscam canais digitais claros e ágeis para contato jurídico.

## Solução proposta

Unificação de um site institucional público responsivo com um painel administrativo privado protegido por autenticação e regras de segurança no Cloud Firestore, preservando integralmente os campos, filtros e totalizadores da planilha original em uma interface web estruturada.

## Principais funcionalidades

- **Site institucional público:** Apresentação do escritório e da equipe, áreas de atuação jurídica, informações profissionais, política de LGPD e formulário integrado ao WhatsApp.
- **Autenticação e segurança:** Acesso administrativo restrito via Firebase Authentication (Google) e regras de segurança no Firestore, além de armazenamento criptografado (AES-GCM-256) e isolado para credenciais opcionais do INSS.
- **Gestão completa de clientes:** Cadastro em seções (Dados Pessoais, Endereço com busca de CEP, Contato e Informações Adicionais), máscaras de entrada, validação de CPF/CNPJ e bloqueio de duplicidades.
- **Pesquisa, relatórios e histórico:** Busca por nome, CPF/CNPJ, código ou mês de nascimento; contagem automática por categoria de benefício (`COUNTIF`/`SUM` via consultas ao Firestore); lista de aniversariantes; histórico de alterações e exportação para CSV (compatível com Excel).
- **Impressão de fichas A4:** Pré-visualização e impressão padronizada em papel A4 com ocultação automática de menus, botões e informações confidenciais.

## Resultado esperado

Centralizar o cadastro de clientes em nuvem com maior confiabilidade, agilidade nas consultas e emissões de fichas cadastrais, rastreabilidade de alterações e conformidade com boas práticas de proteção de dados (LGPD).

## Tecnologias utilizadas

- **Frontend:** React 19, TypeScript, Vite e Tailwind CSS
- **Visualização de dados:** Recharts e Lucide React
- **Backend / Banco de Dados:** Firebase Authentication e Cloud Firestore (projeto `mvp-advocacia`)
- **Criptografia de cofre (opcional no navegador):** Web Crypto API (`PBKDF2` + `AES-GCM-256`)

## Documentação complementar

- [Especificação e Prompt Inicial do Projeto](./docs/prompt-inicial.md)
- [Especificação de Segurança e Regras Firestore](./security_spec.md)
