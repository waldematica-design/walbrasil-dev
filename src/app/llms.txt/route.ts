const siteUrl = "https://walbrasil.dev";

export const dynamic = "force-static";

const link = (title: string, path: string, description: string) =>
  `- [${title}](${new URL(path, siteUrl).href}): ${description}`;

export function GET(): Response {
  const lines = [
    "# Wal Brasil | Desenvolvimento Web e Inteligência Artificial",
    "",
    "> Portfólio profissional de Wal Brasil, desenvolvedor web e fundador da TECÉRALE. Desenvolvimento de sites, sistemas web e aplicações com Next.js, Supabase e inteligência artificial.",
    "",
    "Atendimento em português brasileiro. Tecnologias utilizadas nos projetos: Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vercel e GitHub. As integrações de IA dependem das necessidades e da viabilidade de cada projeto.",
    "",
    "## Serviços e contato",
    "",
    link("Portfólio e serviços", "/", "Landing pages, sites institucionais, sistemas web e MVPs, blogs com painel, sites para clínicas com IA e agendamento e agentes de IA para atendimento. Consulte a página oficial para condições comerciais e canais de contato."),
    "",
    "## Projetos reais",
    "",
    link("Waldemática IA", "/projetos/waldematica-ia", "Plataforma educacional com autenticação, trilhas, avaliações, dashboards, gestão administrativa e Tutor IA."),
    link("Waldemática", "/projetos/waldematica", "Site comercial de cursos em Next.js, com páginas de conversão, captação de leads, checkouts e SEO técnico."),
    link("Blog Waldemática", "/projetos/blog-wordpress-seo", "Projeto editorial em Next.js e MDX, com Supabase, conteúdo versionado e SEO. O endereço histórico do case foi preservado."),
    link("TECÉRALE", "https://tecerale.com.br", "Projeto real de agência de tecnologia com agentes de IA, automações, integrações e soluções web sob medida."),
    "",
    "## Projetos demonstrativos",
    "",
    "Os projetos abaixo são demonstrações técnicas, não clientes reais nem evidências de resultados comerciais.",
    "",
    link("Brasil Cotrim Advocacia", "/projetos/landing-page-advocacia", "Landing page conceitual para o segmento jurídico, com responsividade e chamadas para ação."),
    link("Clínica Silva", "/projetos/clinica-silva", "Site demonstrativo para clínica médica, com apresentação de especialidades e estrutura."),
    "As demonstrações Clínica Aurora e Patas & Estilo também são apresentadas no portfólio e no site da TECÉRALE.",
    "",
    "## Informações legais",
    "",
    link("Política de Privacidade", "/politica-de-privacidade", "Informações sobre tratamento de dados pessoais."),
    link("Termos de Serviço", "/termos-de-servico", "Condições de utilização do site."),
    link("Exclusão de Dados", "/exclusao-de-dados", "Informações sobre solicitações de exclusão de dados."),
    "",
    "## Optional",
    "",
    link("Blog TECÉRALE", "https://blog.tecerale.com.br", "Conteúdo técnico sobre inteligência artificial, automações e desenvolvimento web."),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
