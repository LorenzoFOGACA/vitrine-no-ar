# Vitrine no Ar — Site Institucional

Código-fonte do site institucional da marca **Vitrine no Ar**, desenvolvido com HTML5 semântico, CSS3 moderno e JavaScript puro (sem dependências externas de build).

## Recursos incluídos
- Layout responsivo para celulares, tablets e computadores.
- Identidade visual minimalista voltada ao setor de tecnologia e serviços digitais.
- Navegação intuitiva com cabeçalho fixo, menu mobile acessível e rolagem suave.
- Botões diretos para WhatsApp (`+55 19 99943-5188` -> `https://wa.me/5519999435188`).
- SEO básico configurado (`meta` tags, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml`).

## Como personalizar
1. **Textos editáveis:** procure por trechos entre colchetes `[...]` em `index.html` para inserir a apresentação da marca, descrição real dos serviços, e-mail comercial e horário de atendimento.
2. **Imagens do Portfólio:** salve suas imagens em `assets/images/` (ex.: `projeto-01.jpg`) e descomente as tags `<img>` dentro da seção `#portfolio` em `index.html`.
3. **Domínio (SEO):** após contratar/conectar seu domínio, atualize as URLs em `robots.txt`, `sitemap.xml` e nas tags `og:url` / `og:image` do `index.html`.

## Publicação
Basta enviar toda a pasta `vitrine-no-ar/` para qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages ou servidor tradicional via FTP/cPanel).
