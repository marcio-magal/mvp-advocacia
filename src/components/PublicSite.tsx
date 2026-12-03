import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BENEFIT_CATEGORIES } from '../types/client';
import { formatPhone } from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { ResilientImage } from './ResilientImage';

interface PublicSiteProps {
  onOpenAdmin: () => void;
}

const WHATSAPP_NUMBER = '5511998402100';
const OFFICE_PHONE_DISPLAY = '(11) 3180-4200';
const OFFICE_WHATSAPP_DISPLAY = '(11) 99840-2100';
const OFFICE_EMAIL = 'contato@vasconceloscoutinho.adv.br';

const PRACTICE_PILLARS = [
  {
    index: '01.',
    title: 'Aposentadorias Urbanas, Rurais e de Professores',
    summary:
      'Análise minuciosa de vínculos contributivos, tempo especial, atividade rural em regime de economia familiar e regras de transição previdenciária.',
    items: [
      'Aposentadoria - Urbana',
      'Aposentadoria - Rural',
      'Aposentadoria - Professor',
    ],
  },
  {
    index: '02.',
    title: 'Benefícios por Incapacidade, Pensões e Salário-Maternidade',
    summary:
      'Orientação técnica na instrução documental, requerimentos administrativos e acompanhamento de prazos para proteção familiar e laboral.',
    items: [
      'Auxilio Doença - Urbano e Rural',
      'Pensão por Morte - Urbano e Rural',
      'Salário Materno - Urbano e Rural',
    ],
  },
  {
    index: '03.',
    title: 'Benefícios Assistenciais (LOAS) e Amparo ao Idoso',
    summary:
      'Avaliação socioeconômica e documental para requerimentos de amparo assistencial destinados a pessoas com deficiência e idosos em vulnerabilidade.',
    items: ['BPC LOAS - Deficiente', 'Amparo ao Idoso', 'CadÚnico e Laudos'],
  },
  {
    index: '04.',
    title: 'Consultoria Cível, Planejamento e Revisão Documental',
    summary:
      'Organização de CNIS, retificação de registros civis, orientações contratuais e atendimento multidisciplinar para demandas complementares.',
    items: ['Planejamento Previdenciário', 'Retificação de Documentos', 'Demandas Cíveis'],
  },
];

const TEAM_ASSOCIATES = [
  {
    name: 'Dra. Camila Ribeiro',
    role: 'Advogada Associada',
    specialty: 'Direito Previdenciário Rural e Benefícios Assistenciais',
    image: `${import.meta.env.BASE_URL}src/assets/images/lawyer_camila_ribeiro_1796335972774.jpg`,
    bio: 'Atua há mais de nove anos no atendimento a segurados especiais, trabalhadores rurais e famílias em requerimentos de LOAS e salário-maternidade.',
  },
  {
    name: 'Dr. Rafael Mendonça',
    role: 'Advogado Associado',
    specialty: 'Contencioso Previdenciário e Direito Civil',
    image: `${import.meta.env.BASE_URL}src/assets/images/lawyer_rafael_mendonca_1796335973109.jpg`,
    bio: 'Dedica-se à instrução probatória, revisões de vínculos contributivos, pensões por morte e acompanhamento processual em instâncias ordinárias.',
  },
];

export function PublicSite({ onOpenAdmin }: PublicSiteProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lgpdModalOpen, setLgpdModalOpen] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState<string>(BENEFIT_CATEGORIES[1]);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const whatsappUrl = useMemo(() => {
    const greeting = [
      'Olá, equipe Vasconcelos & Coutinho Advocacia.',
      contactName.trim() ? `Meu nome é ${contactName.trim()}.` : '',
      contactPhone.trim() ? `Telefone para retorno: ${contactPhone.trim()}.` : '',
      `Assunto de interesse: ${contactSubject}.`,
      contactMessage.trim() ? `Resumo da dúvida: ${contactMessage.trim()}` : 'Gostaria de agendar uma orientação jurídica.',
    ]
      .filter(Boolean)
      .join(' ');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(greeting)}`;
  }, [contactName, contactPhone, contactSubject, contactMessage]);

  const formattedPlainMessage = useMemo(() => {
    return [
      `Nome: ${contactName.trim() || 'Não informado'}`,
      `Telefone: ${contactPhone.trim() || 'Não informado'}`,
      `Assunto: ${contactSubject}`,
      `Mensagem: ${contactMessage.trim() || 'Solicitação de orientação jurídica.'}`,
    ].join('\n');
  }, [contactName, contactPhone, contactSubject, contactMessage]);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    setContactSubmitted(true);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(formattedPlainMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#182825]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E2DDD3]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <a
            href="#inicio"
            className="inline-flex items-center gap-3 text-lg font-serif font-semibold tracking-tight text-[#182825] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            <span>Vasconcelos &amp; Coutinho</span>
          </a>

          {/* Zone 2: 4 single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5552]" aria-label="Navegação principal">
            <a href="#escritorio" className="hover:text-[#182825] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              O Escritório
            </a>
            <a href="#atuacao" className="hover:text-[#182825] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Atuação
            </a>
            <a href="#equipe" className="hover:text-[#182825] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Equipe
            </a>
            <a href="#contato" className="hover:text-[#182825] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Contato
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-[#FAF8F4] rounded-md hover:bg-[#253D38] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182825]"
            >
              <Lock className="w-3.5 h-3.5" />
              Área Restrita
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D8D1C4] text-[#182825] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2DDD3] bg-[#FAF8F4] px-6 py-4 space-y-3">
            <a href="#escritorio" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-[#182825]">
              O Escritório
            </a>
            <a href="#atuacao" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-[#182825]">
              Atuação
            </a>
            <a href="#equipe" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-[#182825]">
              Equipe
            </a>
            <a href="#contato" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-medium text-[#182825]">
              Contato
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#182825] text-[#FAF8F4] rounded-md cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              Área Restrita
            </button>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section id="inicio" className="border-b border-[#E2DDD3]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8C6B3F] mb-4">
                  Advocacia Previdenciária e Cível · Atendimento Nacional
                </p>
                <h1
                  className="font-serif font-semibold text-[#182825] leading-[1.08] tracking-tight mb-6"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
                >
                  Rigor documental e orientação jurídica com atendimento humano.
                </h1>
                <p className="text-base text-[#4A5552] leading-relaxed max-w-xl mb-8">
                  O escritório Vasconcelos &amp; Coutinho atua na análise técnica de benefícios
                  previdenciários, assistenciais e demandas cíveis, conduzindo cada etapa com
                  clareza, sigilo profissional e respeito à história de cada cliente.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      'Olá, gostaria de agendar uma consulta com o escritório Vasconcelos & Coutinho Advocacia.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold bg-[#182825] text-[#FAF8F4] rounded-md hover:bg-[#253D38] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Agendar Atendimento via WhatsApp
                  </a>
                  <a
                    href="#atuacao"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#182825] hover:text-[#8C6B3F] transition-colors whitespace-nowrap shrink-0"
                  >
                    Conhecer áreas de atuação
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[320px] lg:min-h-[440px] rounded-lg overflow-hidden border border-[#E2DDD3] bg-[#EFECE5]">
                  <ResilientImage
                    src={`${import.meta.env.BASE_URL}src/assets/images/hero_law_office_1796335972524.jpg`}
                    alt="Recepção e biblioteca jurídica do escritório Vasconcelos & Coutinho Advocacia"
                    fallbackTitle="Vasconcelos & Coutinho Advocacia"
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column institutional strip below hero */}
            <div className="mt-12 pt-8 border-t border-[#E2DDD3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              <div>
                <p className="text-sm font-semibold text-[#182825]">Atendimento Direto</p>
                <p className="text-xs text-[#5B6663] mt-1 leading-relaxed">
                  Escuta atenta para compreender vínculos de trabalho, documentação rural e urbana.
                </p>
              </div>
              <div className="lg:border-l lg:border-[#E2DDD3] lg:pl-8">
                <p className="text-sm font-semibold text-[#182825]">Critério Documental</p>
                <p className="text-xs text-[#5B6663] mt-1 leading-relaxed">
                  Conferência detalhada de registros civis, CNIS, laudos médicos e comprovantes antes de cada protocolo.
                </p>
              </div>
              <div className="lg:border-l lg:border-[#E2DDD3] lg:pl-8">
                <p className="text-sm font-semibold text-[#182825]">Conformidade LGPD</p>
                <p className="text-xs text-[#5B6663] mt-1 leading-relaxed">
                  Tratamento sigiloso de dados pessoais e documentos com acesso restrito e auditável.
                </p>
              </div>
              <div className="lg:border-l lg:border-[#E2DDD3] lg:pl-8">
                <p className="text-sm font-semibold text-[#182825]">Presencial e Digital</p>
                <p className="text-xs text-[#5B6663] mt-1 leading-relaxed">
                  Estrutura preparada para reuniões presenciais e atendimento remoto em todo o país.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sobre a Advogada Fundadora & Escritório */}
        <section id="escritorio" className="bg-white border-b border-[#E2DDD3]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[3/4] max-w-md mx-auto lg:mx-0 rounded-lg overflow-hidden border border-[#E2DDD3] bg-[#EFECE5]">
                  <ResilientImage
                    src={`${import.meta.env.BASE_URL}src/assets/images/lawyer_helena_vasconcelos_1796335972335.jpg`}
                    alt="Dra. Helena Vasconcelos, sócia fundadora do escritório"
                    fallbackTitle="Dra. Helena Vasconcelos"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#5B6663] mt-3">
                  Dra. Helena Vasconcelos · Sócia Fundadora · Advocacia Previdenciária e Cível
                </p>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8C6B3F] mb-3">
                  Liderança &amp; Propósito Institucional
                </p>
                <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[#182825] leading-tight mb-6" style={{ textWrap: 'balance' }}>
                  Uma advocacia pautada pela técnica, pela transparência e pelo respeito ao tempo de quem busca seus direitos.
                </h2>

                <div className="space-y-4 text-[#4A5552] text-[15px] leading-relaxed max-w-2xl">
                  <p>
                    À frente do escritório, a <strong className="font-semibold text-[#182825]">Dra. Helena Vasconcelos</strong> coordena a área
                    previdenciária e o atendimento estratégico às famílias, trabalhadores urbanos, segurados
                    rurais, professores e pessoas em situação de vulnerabilidade social.
                  </p>
                  <p>
                    Fundado com o compromisso de substituir o atendimento impessoal por uma orientação
                    compreensível e bem instruída, o escritório preza pela avaliação honesta de cada
                    cenário jurídico, explicando requisitos legais, prazos e documentos necessários sem
                    promessas irreais.
                  </p>
                </div>

                {/* Editorial pull quote with hairline top/bottom dividers */}
                <blockquote className="my-8 py-6 border-y border-[#E2DDD3] max-w-2xl">
                  <p className="font-serif italic text-xl lg:text-2xl text-[#182825] leading-snug">
                    “Cada requerimento previdenciário representa anos de trabalho e a segurança de uma
                    família. Por isso, tratamos cada documento com precisão técnica e absoluta clareza.”
                  </p>
                  <footer className="mt-3 text-xs font-medium text-[#8C6B3F]">
                    Dra. Helena Vasconcelos · Sócia Fundadora
                  </footer>
                </blockquote>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl pt-2">
                  <div>
                    <p className="text-sm font-semibold text-[#182825]">Ética Profissional</p>
                    <p className="text-xs text-[#5B6663] mt-1">
                      Comunicação transparente sobre riscos, etapas e exigências legais.
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#182825]">Organização Cadastral</p>
                    <p className="text-xs text-[#5B6663] mt-1">
                      Prontuários estruturados para acompanhamento contínuo e ágil.
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#182825]">Sigilo Garantido</p>
                    <p className="text-xs text-[#5B6663] mt-1">
                      Proteção integral das informações pessoais conforme a LGPD.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Áreas de Atuação */}
        <section id="atuacao" className="bg-[#FAF8F4] border-b border-[#E2DDD3]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-widest uppercase text-[#8C6B3F] mb-3">
                Áreas de Atuação e Serviços Jurídicos
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[#182825] leading-tight mb-4" style={{ textWrap: 'balance' }}>
                Atendimento estruturado nas principais demandas previdenciárias e assistenciais.
              </h2>
              <p className="text-sm text-[#4A5552] leading-relaxed">
                Cada solicitação passa por análise individualizada da legislação vigente e do conjunto
                probatório apresentado pelo cliente.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRACTICE_PILLARS.map((pillar) => (
                <article
                  key={pillar.index}
                  className="bg-white border border-[#E2DDD3] rounded-lg p-8 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-mono font-medium text-[#8C6B3F] mb-3">{pillar.index}</p>
                    <h3 className="font-serif text-2xl font-semibold text-[#182825] mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#4A5552] leading-relaxed mb-6">
                      {pillar.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFECE5] text-xs text-[#5B6663] flex flex-wrap items-center gap-x-2 gap-y-1">
                    {pillar.items.map((item, idx) => (
                      <span key={item} className="inline-flex items-center gap-2">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Equipe */}
        <section id="equipe" className="bg-white border-b border-[#E2DDD3]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8C6B3F] mb-3">
                  Corpo Jurídico
                </p>
                <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[#182825] leading-tight" style={{ textWrap: 'balance' }}>
                  Profissionais dedicados ao acompanhamento próximo de cada caso.
                </h2>
              </div>
              <p className="text-xs text-[#5B6663] max-w-sm leading-relaxed">
                Equipe fictícia institucional criada para apresentação do escritório e de suas frentes
                de atendimento previdenciário e cível.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Sócia Fundadora */}
              <article className="bg-[#FAF8F4] border border-[#E2DDD3] rounded-lg overflow-hidden flex flex-col">
                <div className="aspect-[3/4] bg-[#EFECE5]">
                  <ResilientImage
                    src={`${import.meta.env.BASE_URL}src/assets/images/lawyer_helena_vasconcelos_1796335972335.jpg`}
                    alt="Dra. Helena Vasconcelos"
                    fallbackTitle="Dra. Helena Vasconcelos"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs text-[#8C6B3F] font-medium mb-1">
                    Sócia Fundadora · Previdenciário e Cível
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#182825] mb-2">
                    Dra. Helena Vasconcelos
                  </h3>
                  <p className="text-sm text-[#4A5552] leading-relaxed">
                    Coordena a estratégia jurídica, planejamento previdenciário e atendimento consultivo
                    às famílias e segurados.
                  </p>
                </div>
              </article>

              {TEAM_ASSOCIATES.map((member) => (
                <article
                  key={member.name}
                  className="bg-[#FAF8F4] border border-[#E2DDD3] rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-[3/4] bg-[#EFECE5]">
                    <ResilientImage
                      src={member.image}
                      alt={member.name}
                      fallbackTitle={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs text-[#8C6B3F] font-medium mb-1">
                      {member.role} · {member.specialty}
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#182825] mb-2">
                      {member.name}
                    </h3>
                    <p className="text-sm text-[#4A5552] leading-relaxed">{member.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contato & Integração WhatsApp */}
        <section id="contato" className="bg-[#FAF8F4]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-medium tracking-widest uppercase text-[#8C6B3F] mb-3">
                    Canais de Atendimento
                  </p>
                  <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[#182825] leading-tight mb-4" style={{ textWrap: 'balance' }}>
                    Agende sua orientação com nossa equipe.
                  </h2>
                  <p className="text-sm text-[#4A5552] leading-relaxed">
                    Preencha os dados ao lado para iniciar o atendimento diretamente pelo WhatsApp ou
                    utilize um dos nossos canais institucionais.
                  </p>
                </div>

                <div className="border-t border-[#E2DDD3] pt-6 space-y-4 text-sm text-[#4A5552]">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#8C6B3F] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#182825]">Endereço do Escritório (Fictício)</p>
                      <p className="text-xs text-[#5B6663] mt-0.5">
                        Av. Paulista, 1420 · Conjunto 904 · Bela Vista, São Paulo/SP
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#8C6B3F] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#182825]">Horário de Atendimento</p>
                      <p className="text-xs text-[#5B6663] mt-0.5">
                        Segunda a sexta-feira, das 08h30 às 17h30
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#8C6B3F] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#182825]">Telefone e WhatsApp</p>
                      <p className="text-xs text-[#5B6663] mt-0.5 tabular-nums">
                        Fixo: {OFFICE_PHONE_DISPLAY} · WhatsApp: {OFFICE_WHATSAPP_DISPLAY}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#8C6B3F] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-[#182825]">E-mail Institucional</p>
                      <p className="text-xs text-[#5B6663] mt-0.5">{OFFICE_EMAIL}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E2DDD3] rounded-lg p-6 sm:p-8">
                <h3 className="font-serif text-2xl font-semibold text-[#182825] mb-2">
                  Pré-atendimento via WhatsApp
                </h3>
                <p className="text-xs text-[#5B6663] mb-6">
                  Seus dados são utilizados apenas para compor a mensagem inicial de contato, em
                  conformidade com a LGPD.
                </p>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pub-name" className="block text-xs font-medium text-[#182825] mb-1.5">
                        Nome completo *
                      </label>
                      <input
                        id="pub-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => {
                          setContactName(e.target.value);
                          setContactSubmitted(false);
                        }}
                        placeholder="Digite seu nome"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D8D1C4] rounded-md text-[#182825] focus:outline-none focus:border-[#182825]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pub-phone" className="block text-xs font-medium text-[#182825] mb-1.5">
                        Celular / WhatsApp *
                      </label>
                      <input
                        id="pub-phone"
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => {
                          setContactPhone(formatPhone(e.target.value, true));
                          setContactSubmitted(false);
                        }}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D8D1C4] rounded-md text-[#182825] focus:outline-none focus:border-[#182825]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pub-subject" className="block text-xs font-medium text-[#182825] mb-1.5">
                      Assunto / Categoria de Interesse
                    </label>
                    <select
                      id="pub-subject"
                      value={contactSubject}
                      onChange={(e) => {
                        setContactSubject(e.target.value);
                        setContactSubmitted(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D8D1C4] rounded-md text-[#182825] focus:outline-none focus:border-[#182825]"
                    >
                      {BENEFIT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                      <option value="Consultoria Cível / Documental">Consultoria Cível / Documental</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="pub-msg" className="block text-xs font-medium text-[#182825] mb-1.5">
                      Breve resumo do atendimento
                    </label>
                    <textarea
                      id="pub-msg"
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => {
                        setContactMessage(e.target.value);
                        setContactSubmitted(false);
                      }}
                      placeholder="Descreva sua dúvida sem incluir senhas ou documentos sigilosos..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D8D1C4] rounded-md text-[#182825] focus:outline-none focus:border-[#182825]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#182825] text-[#FAF8F4] rounded-md hover:bg-[#253D38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Preparar Mensagem para WhatsApp
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#182825] text-[#182825] rounded-md hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0"
                    >
                      Abrir WhatsApp Direto
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </form>

                {contactSubmitted && (
                  <div className="mt-6 p-4 rounded-md bg-[#F4F7F5] border border-[#CBE0D5]">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#182825] mb-2">
                      <CheckCircle2 className="w-4 h-4 text-[#166534]" />
                      Atendimento pronto para envio no WhatsApp
                    </div>
                    <pre className="text-xs text-[#4A5552] whitespace-pre-wrap font-sans bg-white border border-[#E2DDD3] rounded p-3 mb-3">
                      {formattedPlainMessage}
                    </pre>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#166534] text-white rounded-md hover:bg-[#14532D] transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Enviar agora pelo WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D8D1C4] bg-white text-[#182825] rounded-md hover:bg-[#FAF8F4] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedMessage ? 'Copiado!' : 'Copiar texto'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#182825] text-[#FAF8F4]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/15">
            <div className="inline-flex items-center gap-3">
              <BrandMark className="w-7 h-7" inverted />
              <div>
                <p className="font-serif text-lg font-semibold">Vasconcelos &amp; Coutinho Advocacia</p>
                <p className="text-xs text-[#C7D0CD]">
                  Direito Previdenciário e Cível · Escritório Institucional Fictício
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#C7D0CD]">
              <a href="#escritorio" className="hover:text-white transition-colors">O Escritório</a>
              <a href="#atuacao" className="hover:text-white transition-colors">Atuação</a>
              <a href="#equipe" className="hover:text-white transition-colors">Equipe</a>
              <a href="#contato" className="hover:text-white transition-colors">Contato</a>
              <button
                type="button"
                onClick={() => setLgpdModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacidade &amp; LGPD
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-white font-medium hover:underline underline-offset-4 cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                Painel Administrativo
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A3B1AD]">
            <p>
              © {new Date().getFullYear()} Vasconcelos &amp; Coutinho Advocacia. Conteúdo institucional
              fictício para demonstração de gestão jurídica, sem promessa de resultados processuais.
            </p>
            <p className="inline-flex items-center gap-1.5 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4B483]" />
              Tratamento de dados em conformidade com a LGPD (Lei nº 13.709/2018)
            </p>
          </div>
        </div>
      </footer>

      {/* LGPD Modal */}
      {lgpdModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="lgpd-title">
          <div className="bg-white border border-[#E2DDD3] rounded-lg max-w-lg w-full p-6 sm:p-8 text-[#182825]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#182825]" />
                <h3 id="lgpd-title" className="font-serif text-2xl font-semibold">
                  Política de Privacidade e LGPD
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLgpdModalOpen(false)}
                aria-label="Fechar aviso LGPD"
                className="p-1.5 text-[#5B6663] hover:text-[#182825] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#4A5552] leading-relaxed">
              <p>
                Os dados pessoais coletados pelo escritório destinam-se exclusivamente ao atendimento
                jurídico, instrução documental e cumprimento de obrigações legais (Lei nº 13.709/2018).
              </p>
              <p>
                Credenciais de acesso a portais externos não são armazenadas em texto puro. Quando
                estritamente necessárias por solicitação do titular, permanecem isoladas em cofre
                criptografado (AES-GCM 256) e não são exibidas em fichas impressas ou exportações.
              </p>
              <p>
                O titular pode solicitar consulta, retificação ou exclusão de seus registros a qualquer
                momento pelos canais oficiais de atendimento.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLgpdModalOpen(false)}
                className="px-4 py-2 text-sm font-medium bg-[#182825] text-[#FAF8F4] rounded-md cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
