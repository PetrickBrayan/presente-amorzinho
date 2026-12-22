# Para o meu amorzinho ♡

Site-presente estático (React + Vite + Tailwind), tudo em **um único repositório**:
código, textos, músicas e foto. Publica sozinho no GitHub Pages.

## Colocar no ar (repositório `presente-amorzinho`)

1. Clone o repositório e guarde as músicas e a foto que já estão nele:

   ```bash
   git clone https://github.com/petrickbrayan/presente-amorzinho.git
   cd presente-amorzinho
   mkdir ../midia && cp *.mp3 foto.jpg ../midia/
   ```

2. Apague o site antigo e copie este projeto para dentro (inclusive os arquivos ocultos):

   ```bash
   git rm -rf -q .
   cp -r /caminho/onde/extraiu/site/. .
   cp ../midia/* public/
   ```

   Os nomes precisam ficar **exatamente** assim em `public/`:
   `foto.jpg`, `Video Games.mp3`, `Young and Beautiful.mp3`, `Yes To Heaven.mp3`, `Salvatore.mp3`.

3. Envie:

   ```bash
   git add -A
   git commit -m "Presente novo"
   git push
   ```

4. No GitHub: **Settings → Pages → Source: GitHub Actions**. Em 1–2 minutos o site fica em
   `https://petrickbrayan.github.io/presente-amorzinho/`.

Se faltar alguma música ou a foto em `public/`, a publicação falha de propósito, avisando
qual arquivo está faltando (aba **Actions**).

## Personalizar

- **Textos novos** (linha do tempo, motivos, "Abra quando...", vales, segredo):
  `src/lib/conteudo.ts`.
- **Seu WhatsApp** nos botões "Avisar"/"Responder": `WHATSAPP` em `src/lib/presente.ts`
  (ex.: `"5521999999999"`). Vazio = o botão copia a mensagem.
- **Senha**: `PIN_CORRETO` em `src/lib/presente.ts` (hoje é 05092025).
- **Data do contador**: `DATA_INICIO` em `src/lib/presente.ts`.

Dá para editar direto no site do GitHub (ícone de lápis no arquivo): ao salvar, ele publica de novo.

## Rodar no computador

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes
npm run build    # gera a pasta dist/
```

## Segredo ♡

Tocar 7 vezes seguidas no disco da vitrola abre uma mensagem escondida.
