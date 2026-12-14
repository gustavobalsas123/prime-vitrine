// Gera as páginas de venda (anúncios) a partir dos dados da vitrine (index.html).
// Uso: node ferramentas/gerar-lps.mjs   → escreve /<slug>/index.html
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const a = src.indexOf("const W6="), b = src.indexOf('];', src.indexOf('const P=[')) + 2;
const ctx = {}; vm.runInNewContext(src.slice(a, b).replace('const P=', 'this.P=').replace(/^const /m, 'var '), ctx);
const P = ctx.P; const byId = Object.fromEntries(P.map(p => [p.id, p]));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LPS = [
  { slug: 'basculantes', ids: ['rt7c', 'rt4c', 'bicac', 'b2p'], hero: 'rt7c-1',
    title: 'Carreta Basculante NOMA | Rodotrem e Bitrem · MA, PA e TO',
    desc: 'Rodotrem Basculante 7C e 4C, Bitrem Bi-Caçamba e Basculante 2 Pistões NOMA Linha Titanium. Finame, BNB FNE ou consórcio. Cotação pelo WhatsApp.',
    tag: 'Basculantes NOMA · Linha Titanium',
    h1: 'Basculantes para grãos, minério e brita',
    sub: 'Rodotrem 7C e 4C, Bitrem Bi-Caçamba e Basculante 2 Pistões. Pague com Finame, BNB FNE ou consórcio de pesados.',
    plate: [['até 70 m³', 'por composição dupla'], ['48,9 t', 'de carga líquida'], ['Freio EBS', 'em toda a linha']] },
  { slug: 'graneleiros', ids: ['rtgran', 'gran4'], hero: 'rtgran-1',
    title: 'Carreta Graneleira NOMA | Rodotrem e 4 eixos · MA, PA e TO',
    desc: 'Rodotrem Graneleiro e Graneleiro 4 eixos NOMA com placas EcoTech de alumínio. Finame, BNB FNE ou consórcio. Cotação pelo WhatsApp.',
    tag: 'Graneleiros NOMA · Linha Titanium',
    h1: 'Graneleiros que não enferrujam nem deformam',
    sub: 'Rodotrem Graneleiro e Graneleiro 4 eixos com placas EcoTech de alumínio. Pague com Finame, BNB FNE ou consórcio.',
    plate: [['50 t', 'carga líquida no rodotrem'], ['EcoTech', 'placas de alumínio'], ['Freio EBS', 'em toda a linha']] },
  { slug: 'tanques', ids: ['bitq', 'bt45', 't50', 't30'], hero: 'bt45-1',
    title: 'Carreta Tanque NOMA para combustível | 30 a 62 mil litros · MA, PA e TO',
    desc: 'Bitanque 62.000 L, Bitrem Tanque 45.000 L e semirreboques tanque 50.000 L e 30.000 L NOMA. Aferição IPEM. Finame, BNB FNE ou consórcio.',
    tag: 'Tanques NOMA · Linha Titanium',
    h1: 'Tanques para combustível de 30 a 62 mil litros',
    sub: 'Bitanque, Bitrem Tanque e semirreboques tanque, compartimentados para transporte de produtos perigosos. Pague com Finame, BNB FNE ou consórcio.',
    plate: [['62.000 L', 'no Bitanque'], ['IPEM', 'aferição Inmetro'], ['Freio EBS', 'em toda a linha']] },
  { slug: 'carga-especial', ids: ['ct', 'furg'], hero: 'ct-1',
    title: 'Carrega Tudo e Furgão NOMA | Máquinas e carga seca · MA, PA e TO',
    desc: 'Carrega Tudo pescoço Naja com rampas eletro-hidráulicas e Furgão 3 eixos em alumínio NOMA. Finame, BNB FNE ou consórcio. Cotação pelo WhatsApp.',
    tag: 'Carga especial NOMA · Linha Titanium',
    h1: 'Carrega Tudo para máquinas e Furgão para carga seca',
    sub: 'Plataforma de 3 m com rampas eletro-hidráulicas e furgão vedado em alumínio. Pague com Finame, BNB FNE ou consórcio.',
    plate: [['32,8 t', 'no Carrega Tudo'], ['3,0 m', 'de plataforma'], ['Freio EBS', 'em toda a linha']] },
  { slug: 'florestal-conteiner', ids: ['flor', 'pc'], hero: 'flor-1',
    title: 'Bitrem Florestal e Porta Contêiner NOMA · MA, PA e TO',
    desc: 'Bitrem Florestal para toras e Porta Contêiner 20 e 40 pés NOMA Linha Titanium. Finame, BNB FNE ou consórcio. Cotação pelo WhatsApp.',
    tag: 'Florestal e contêiner NOMA · Linha Titanium',
    h1: 'Bitrem Florestal e Porta Contêiner',
    sub: 'Toras com amarração pneumática e contêineres de 20 ou 40 pés com 8 pinos de travamento. Pague com Finame, BNB FNE ou consórcio.',
    plate: [['36,7 t', 'de toras no bitrem'], ['20\' / 40\'', 'contêineres'], ['Freio EBS', 'em toda a linha']] },
];

const WA_ICON = '<svg viewBox="0 0 32 32" fill="#fff" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.4 14.6 14.6 0 0 0 5.6 5c2.1.9 2.9 1 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.1-.3-.2-.7-.4z"/></svg>';

const FAQ = [
  ['Quanto custa?', 'O valor depende da configuração (com ou sem pneus, opcionais) e da forma de pagamento. Pela cotação, a Prime monta a proposta com o valor atualizado da fábrica.'],
  ['Dá para financiar?', 'Sim. Todos os modelos têm código Finame (BNDES) para financiar pelo seu banco. Também atendemos pelo BNB FNE e por consórcio de pesados da Âncora Consórcios.'],
  ['Qual o prazo de entrega?', 'A NOMA fabrica sob pedido. O prazo é informado na proposta, de acordo com a agenda de produção da fábrica no momento do pedido.'],
  ['Onde retiro a carreta?', 'Na fábrica da NOMA em Sarandi – PR. A nota é refaturada pela Prime, distribuidor autorizado para Maranhão, Pará e Tocantins.'],
  ['Vem com pneus?', 'Você escolhe: com pneus (rodagem + estepe) ou sem pneus, se já tiver os seus.'],
];

function page(lp) {
  const prods = lp.ids.map(id => byId[id]);
  const cards = prods.map(p => `
  <article class="md">
    <div class="ph"><img loading="lazy" src="/img/${p.id}-1.jpg" alt="${esc(p.n)} NOMA"></div>
    <div class="mb">
      <h3>${esc(p.n)}</h3>
      <p>${esc(p.l)}</p>
      <div class="sp">${p.s.map(s => `<div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>
      <ul class="wy">${p.w.slice(0, 4).map(w => `<li><b>${esc(w[0])}</b> · ${esc(w[1])}</li>`).join('')}</ul>
      <div class="ac"><button type="button" class="btn" data-pick="${esc(p.n)}">Cotar este modelo</button><a class="lk" href="/#p-${p.id}">Ficha técnica completa →</a></div>
    </div>
  </article>`).join('');

  const ld = {
    '@context': 'https://schema.org', '@type': 'WebPage', name: lp.title, description: lp.desc,
    url: `https://primecarretas.com.br/${lp.slug}/`,
    publisher: { '@type': 'Organization', name: 'Prime Patrimônios & Negócios', url: 'https://primecarretas.com.br/', telephone: '+55 98 98850-0273',
      address: { '@type': 'PostalAddress', streetAddress: 'Av. dos Holandeses, nº 2, Qd. 35, Loja 201, Calhau', addressLocality: 'São Luís', addressRegion: 'MA', addressCountry: 'BR' } },
    mainEntity: { '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }
  };

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(lp.title)}</title>
<meta name="description" content="${esc(lp.desc)}">
<link rel="canonical" href="https://primecarretas.com.br/${lp.slug}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Prime Carretas · Distribuidor NOMA">
<meta property="og:title" content="${esc(lp.title)}">
<meta property="og:description" content="${esc(lp.desc)}">
<meta property="og:image" content="https://primecarretas.com.br/img/${lp.hero}.jpg">
<meta property="og:url" content="https://primecarretas.com.br/${lp.slug}/">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<script src="/js/rastreio.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/js/lp.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-lp="${lp.slug}">
<header><div class="wrap">
  <a href="/" aria-label="Vitrine Prime"><img class="lp" src="/img/logo-prime.svg" alt="Prime Patrimônios & Negócios"></a>
  <img class="ln" src="/img/logo-noma.png" alt="NOMA do Brasil">
</div></header>

<section class="hero">
  <img class="bg" src="/img/${lp.hero}.jpg" alt="">
  <div class="wrap">
    <span class="tag"><i></i>${esc(lp.tag)} · MA · PA · TO</span>
    <h1>${esc(lp.h1)}</h1>
    <p>${esc(lp.sub)}</p>
    <div class="cta"><a class="btn" href="#cotar">Pedir cotação</a><a class="btn ghost wa" data-wa href="#">Falar no WhatsApp</a></div>
    <div class="plate">${lp.plate.map(x => `<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div>
  </div>
</section>

<section class="band" id="modelos"><div class="wrap">
  <h2>Escolha o modelo</h2>
  <p class="lead">Todos da Linha Titanium da NOMA, com pintura E-Coat antiferrugem, freio EBS e lanternas LED.</p>
  <div class="mds">${cards}
  </div>
</div></section>

<section class="band dark"><div class="wrap">
  <h2>Como você pode pagar</h2>
  <div class="pay">
    <div><h3>Finame (BNDES)</h3><p>Todos os modelos têm código Finame para financiar pelo seu banco.</p></div>
    <div><h3>BNB FNE</h3><p>Linha do Banco do Nordeste para quem produz e transporta na região.</p></div>
    <div><h3>Consórcio de pesados</h3><p>Carta de consórcio para implemento, com a Âncora Consórcios.</p></div>
    <div><h3>À vista ou banco</h3><p>Pagamento direto ou financiamento bancário convencional.</p></div>
  </div>
</div></section>

<section class="band" id="cotar"><div class="wrap fw">
  <div>
    <h2>Peça sua cotação</h2>
    <p class="lead">Preencha e envie pelo WhatsApp. Um consultor da Prime responde com a proposta e as condições de pagamento.</p>
    <ul class="ok"><li>Distribuidor autorizado NOMA para MA, PA e TO</li><li>Proposta com fotos, ficha técnica e código Finame</li><li>Escritório em São Luís · CNPJ 17.535.051/0001-10</li></ul>
  </div>
  <form id="fm">
    <div class="two"><label>Seu nome<input name="nm" autocomplete="name" required></label><label>Empresa<input name="em" autocomplete="organization"></label></div>
    <div class="two"><label>Cidade / UF<input name="ci" placeholder="Ex.: Balsas / MA" required></label><label>Modelo<select name="md">${prods.map(p => `<option>${esc(p.n)}</option>`).join('')}<option>Ainda não sei, quero orientação</option></select></label></div>
    <div class="two"><label>Quantidade<input name="q" type="number" min="1" value="1" inputmode="numeric"></label><label>Pneus<select name="pn"><option>Com pneus (rodagem + estepe)</option><option>Sem pneus</option><option>Ainda não sei</option></select></label></div>
    <div class="two"><label>Forma de pagamento<select name="pg"><option>Finame (BNDES)</option><option>BNB FNE</option><option>Consórcio</option><option>Financiamento bancário</option><option>À vista</option><option>Quero orientação</option></select></label>
    <label>Quando pretende comprar?<select name="qd"><option>Nos próximos 30 dias</option><option>Em 1 a 3 meses</option><option>Em 3 a 6 meses</option><option>Só pesquisando por enquanto</option></select></label></div>
    <a class="btn send" id="send" href="#" data-lead="">${WA_ICON}Enviar pelo WhatsApp</a>
    <p class="note">Abre o WhatsApp da Prime com sua mensagem pronta. Nada é enviado sem você confirmar lá.</p>
  </form>
</div></section>

<section class="band"><div class="wrap faq">
  <h2>Perguntas frequentes</h2>
  ${FAQ.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n  ')}
  <p class="more">Quer ver os outros implementos? <a href="/">Abra a vitrine completa</a>.</p>
</div></section>

<footer><div class="wrap">
  <div class="lg"><img src="/img/logo-prime.svg" alt="Prime"><img src="/img/logo-noma.png" alt="NOMA"></div>
  <p>Prime Patrimônios & Negócios Ltda · CNPJ 17.535.051/0001-10 · Av. dos Holandeses, nº 2, Qd. 35, Loja 201, Calhau, São Luís – MA · <a href="mailto:comercial@primecarretas.com.br">comercial@primecarretas.com.br</a></p>
  <p>Fabricante: NOMA do Brasil S/A · Fábrica em Sarandi – PR · Imagens ilustrativas · <a href="/privacidade/">Privacidade</a></p>
</div></footer>

<div class="bar"><a class="btn" href="#cotar">Pedir cotação</a><a class="w" data-wa href="#" aria-label="WhatsApp">${WA_ICON}</a></div>

<script>
{
const LP=${JSON.stringify(lp.h1)};
const gen='Olá, Prime! Vi a página de '+${JSON.stringify(lp.slug.replace('-', ' e '))}+' e quero falar com um consultor.';
document.querySelectorAll('[data-wa]').forEach(a=>{a.href=PrimeTrack.wa(gen);a.dataset.prod=LP});
const fm=document.getElementById('fm'),send=document.getElementById('send');
function up(){const v=Object.fromEntries(new FormData(fm));
  let t='Olá, Prime! Quero uma cotação.\\n\\n*Implemento:* '+v.md+'\\n*Quantidade:* '+(v.q||'1')+'\\n*Pneus:* '+v.pn+'\\n*Pagamento:* '+v.pg+'\\n*Quando:* '+v.qd;
  if(v.nm)t+='\\n*Nome:* '+v.nm;if(v.em)t+='\\n*Empresa:* '+v.em;if(v.ci)t+='\\n*Cidade/UF:* '+v.ci;
  send.href=fm.checkValidity()?PrimeTrack.wa(t):'#';send.dataset.lead=v.md}
fm.addEventListener('input',up);fm.addEventListener('change',up);up();
send.addEventListener('click',e=>{up();if(send.getAttribute('href')==='#'){e.preventDefault();fm.reportValidity()}});
fm.addEventListener('submit',e=>{e.preventDefault();if(fm.reportValidity())send.click()});
document.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{fm.md.value=b.dataset.pick;up();document.getElementById('cotar').scrollIntoView({behavior:'smooth'});setTimeout(()=>fm.nm.focus({preventScroll:true}),500)}));
}
</script>
</body>
</html>
`;
}

for (const lp of LPS) {
  const dir = path.join(ROOT, lp.slug); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(lp));
  console.log('ok', lp.slug, lp.ids.map(i => byId[i] ? i : '!!' + i).join(','));
}
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://primecarretas.com.br/</loc></url>
${LPS.map(l => `  <url><loc>https://primecarretas.com.br/${l.slug}/</loc></url>`).join('\n')}
</urlset>
`);
