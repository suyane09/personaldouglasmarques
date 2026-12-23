# Douglas Marques · Personal Trainer

Esta pasta contém o site estático completo, sem dependências de instalação ou compilação. Abra `index.html` ou, nesta pasta, execute `python3 -m http.server` e acesse `http://localhost:8000`. A prévia HTML entregue separadamente é autônoma, não acompanha alterações posteriores e está marcada como não indexável.

## Domínio

O domínio oficial está em aberto. Quando estiver definido, execute `python3 configurar-dominio.py https://seudominio.com.br` nesta pasta com o endereço correto. O comando ajusta a URL canônica, as URLs do Open Graph, o sitemap e o robots.txt. O comando não publica o site.

## Manutenção

| Item | Local |
|---|---|
| Conteúdo e perguntas | `index.html`, incluindo os dados estruturados de perguntas frequentes |
| Preços | Em `index.html`, revise os atributos de cada plano, os valores visíveis, as porcentagens, a comparação anual, os links dos botões e as ofertas no JSON-LD. Visual em `css/plans.css`, carrossel do celular em `js/plans.js` |
| WhatsApp | Constante `WHATSAPP` em `js/app.js` e número nos links, rodapé e JSON-LD em `index.html` |
| Fotos e fontes | Pastas `img` e `fonts`. O monograma DM claro está no símbolo SVG de `index.html`. A marca original continua em `img/logo.png` |
| Cores, espaçamentos, tipografia e transições | `css/refino.css` (carregado por último) |
| Resultados, relatos, galeria, modalidades, benefícios, agenda e medição | `js/conteudo.js` |

O seletor parte do plano trimestral, que é o destacado. A pré-avaliação pode ser feita sem plano. Ao escolher um plano ou usar a opção de incluir o objetivo, a mensagem passa a considerar essa escolha. Nome e observação sobre saúde só entram na mensagem da pré-avaliação. O site não efetua cobrança nem envia mensagens sozinho.

Use somente material autorizado e informações confirmadas. As seções opcionais continuam ocultas enquanto os campos necessários não forem preenchidos. O item Resultados do menu e o carrossel dependem da lista `resultados` em `js/conteudo.js` (fotos em `img/resultados`, comportamento em `js/coverflow.js`, visual em `css/coverflow.css`).

Google Analytics está desativado. Com um ID GA4 configurado, o site solicita consentimento. Os eventos próprios são `clique_whatsapp`, `clique_instagram`, `anamnese_envio`, `recomendacao_plano` e `objetivo_escolhido`. Ao ativar o GA4, mantenha a medição automática de links externos desativada para evitar o registro de URLs de mensagens.

## Animações

Entradas na rolagem, títulos, parallax e reflexo dos cards ficam em `js/motion.js` e `css/motion.css`. Com "reduzir movimento" ativado no aparelho, nada disso roda.

## Vercel

O Root Directory pode ficar na raiz do repositório (`vercel.json` da raiz) ou em `site` (`site/vercel.json`). No build, `build-seo.mjs` usa `SITE_URL` ou o domínio de produção da Vercel para preencher canonical, Open Graph, robots.txt e sitemap.xml.
