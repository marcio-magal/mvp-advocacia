# Criação de Sistema Web para Escritório de Advocacia

Desenvolva uma aplicação web completa, moderna e profissional para um escritório de advocacia fictício. O projeto deverá combinar um site institucional público com um painel administrativo privado para gerenciamento de clientes.

O objetivo é substituir uma planilha Excel com formulários VBA por um sistema web mais bonito, organizado, intuitivo e funcional, preservando todas as funcionalidades de cadastro existentes.

## 1. Identidade e apresentação institucional

Crie uma empresa fictícia de advocacia, incluindo:

- Nome comercial e identidade visual.
- Logotipo provisório.
- Uma advogada fictícia como principal representante da empresa.
- Fotografia profissional feminina para representar a advogada.
- Possibilidade de apresentar outros profissionais, caso o escritório tenha uma equipe.
- Imagens de capa elegantes e profissionais.
- Textos institucionais fictícios, mas realistas.

O site público deverá possuir:

- Página inicial com apresentação do escritório.
- Seção sobre a advogada e sua equipe.
- Áreas de atuação e serviços jurídicos.
- Informações profissionais.
- Contato com integração ao WhatsApp.
- Layout responsivo para computadores e celulares.

A identidade visual deve transmitir confiança, sofisticação e profissionalismo. Evite aparência genérica de templates.

Não invente registros profissionais reais ou prometa resultados jurídicos.

## 2. Painel administrativo

Crie uma área administrativa protegida por autenticação, com navegação intuitiva e interface profissional.

O painel deverá apresentar um dashboard com:

- Total de clientes cadastrados.
- Cadastros recentes.
- Quantidade de clientes por categoria de benefício.
- Gráficos e indicadores estatísticos.

### Cadastro de clientes

Reproduza os campos e funcionalidades do formulário original da planilha Excel.

Organize os campos em seções:

**Dados pessoais:**

- Nome completo.
- CPF/CNPJ.
- RG.
- Estado civil.
- Data de nascimento.
- Sexo.

**Endereço:**

- CEP.
- Endereço.
- Número.
- Bairro.
- Complemento.
- Cidade.
- UF.

**Contato:**

- Telefone.
- Celular.
- E-mail.

**Informações adicionais:**

- Benefício.
- Data de entrada.
- Corretor.
- Observações.

A planilha também possui um campo de Senha INSS. Avalie sua necessidade e não armazene credenciais em texto puro. Caso seja indispensável, utilize armazenamento criptografado e acesso extremamente restrito.

Não acrescente campos desnecessários, como códigos de clientes que não fazem parte do formulário funcional original.

Implemente as seguintes operações:

- Cadastrar clientes.
- Pesquisar clientes.
- Visualizar informações completas.
- Editar cadastros.
- Excluir cadastros com confirmação.
- Pesquisar por nome, CPF, código ou mês de nascimento, conforme as funcionalidades originais.
- Validar campos e impedir duplicidade de CPF.
- Utilizar máscaras nos campos apropriados.

### Categorias de benefícios

Utilize exatamente as categorias da planilha original:

1. Aposentadoria - Rural
2. Aposentadoria - Urbana
3. Aposentadoria - Professor
4. Salário Materno - Rural
5. Salário Materno - Urbano
6. Pensão por Morte - Urbano
7. Pensão por Morte - Rural
8. Auxilio Doença - Rural
9. Auxilio Doença - Urbano
10. BPC LOAS - Deficiente
11. Amparo ao Idoso
12. Outros

Crie um relatório que contabilize automaticamente a quantidade de clientes em cada categoria.

A planilha original utiliza COUNTIF para contar os registros de cada benefício e SUM para calcular o total. Reproduza essa lógica utilizando consultas ao Firebase, atualizando os indicadores automaticamente após cadastros, edições e exclusões.

Não invente cálculos previdenciários ou valores de benefícios.

## 3. Impressão de fichas

Crie uma funcionalidade para imprimir individualmente a ficha de cada cliente.

O modelo deverá ser profissional, organizado e adequado ao papel A4.

Inclua todos os campos do cadastro, respeitando os dados efetivamente preenchidos.

A impressão deverá possuir:

- Cabeçalho com a identidade do escritório.
- Título de ficha cadastral.
- Informações organizadas por seções.
- Formatação adequada para impressão.
- Ocultação de menus e botões durante a impressão.
- Visualização prévia.
- Não exibir informações confidenciais, como senhas.

Corrija as inconsistências existentes no modelo de impressão da planilha original.

## 4. Banco de dados e tecnologias

Utilize Firebase como infraestrutura de backend.

**IMPORTANTE: já existe um projeto Firebase criado. Não crie outro projeto. Apenas configure a aplicação para utilizar o projeto existente:**

- Project ID: `mvp-advocacia`

Utilize preferencialmente:

- React.
- TypeScript.
- Firebase Authentication.
- Cloud Firestore.
- CSS moderno ou Tailwind CSS.

Configure a persistência real dos cadastros no Firestore.

Implemente autenticação, proteção das rotas administrativas e regras de segurança no Firebase.

Não utilize localStorage como substituto do banco de dados.

Não exponha credenciais privadas no frontend. Se precisar de configurações adicionais do Firebase, indique claramente o que precisa ser fornecido ou configurado.

## 5. Melhorias adicionais

Inclua, se possível:

- Exportação de cadastros para Excel ou CSV.
- Lista de aniversariantes.
- Histórico de alterações nos cadastros.
- Filtros e paginação.
- Confirmação antes de excluir registros.
- Layout responsivo.

Considere a LGPD no tratamento dos dados pessoais dos clientes.

## 6. Diretrizes de desenvolvimento

O sistema deverá ser realmente funcional, não apenas uma demonstração visual.

Priorize:

- Design moderno e profissional.
- Interface intuitiva.
- Componentes reutilizáveis.
- Código organizado.
- Boa experiência de utilização.
- Segurança e persistência dos dados.
- Facilidade de manutenção e personalização.

Ao finalizar, verifique o funcionamento dos cadastros, pesquisas, edições, exclusões, relatórios, autenticação e impressão.
