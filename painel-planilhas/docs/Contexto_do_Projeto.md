# Contexto do Projeto — Painel de Planilhas

> **Finalidade deste documento:** servir como contexto-base persistente para uma IA que precise entender, manter ou evoluir o projeto sem reler todos os arquivos a cada solicitação. Este documento descreve a arquitetura, os contratos, os dados, as responsabilidades e os fluxos conhecidos. Ele não substitui os arquivos-fonte quando uma alteração concreta exigir conferir implementação, detalhes de sintaxe ou comportamento ainda não documentado.

---

## 1. Instruções obrigatórias para a IA que assumir o projeto

### 1.1 Como iniciar uma tarefa

1. Leia este `Contexto_do_Projeto.md` primeiro.
2. Use o mapa de arquivos, os contratos e os fluxos descritos aqui para compreender o projeto e identificar quais partes provavelmente serão afetadas.
3. **Não releia todos os arquivos automaticamente.** Solicite/abra inicialmente apenas os arquivos diretamente necessários para a tarefa atual.
4. Antes de editar, identifique:
   - o comportamento atual relevante;
   - os arquivos que implementam esse comportamento;
   - os módulos que dependem deles;
   - os contratos que precisam permanecer compatíveis;
   - os riscos de regressão e os testes adequados.
5. Se o contexto não for suficiente, **peça ao usuário os arquivos adicionais necessários**. Explique brevemente por que cada arquivo é necessário. Nunca presuma que a lista de arquivos disponível é completa.
6. Se, durante a análise ou implementação, surgir uma dependência não examinada, solicite também esse arquivo. A IA pode pedir quantos arquivos adicionais forem necessários, em qualquer etapa; não deve limitar a análise à lista inicial.
7. Se um arquivo mencionado não estiver disponível, peça seu conteúdo ou uma cópia atualizada. Não invente sua implementação.
8. Diferencie sempre:
   - **Fato confirmado:** observado no código ou neste documento;
   - **Inferência:** conclusão provável, mas ainda não confirmada;
   - **Ponto pendente:** depende de arquivo, configuração, serviço externo ou confirmação do usuário.
9. Preserve a arquitetura e o estilo existentes sempre que possível. Evite reescrever módulos não relacionados à solicitação.
10. Não exponha, copie para logs, inclua em documentação pública ou envie a terceiros tokens, senhas, códigos de recuperação ou credenciais encontrados no projeto.

### 1.2 Regra de leitura seletiva

Use este mapa como índice:

| Necessidade da tarefa | Arquivos para começar |
|---|---|
| Alterar campos, abas, status, filtros ou classificação de dados | `js/config.js`; depois `js/ui-cards.js`, `js/ui-modals.js` e `js/api.js` conforme o impacto |
| Corrigir sincronização, leitura ou gravação no Google Sheets | `js/api.js`, `js/app.js`, `js/config.js`; solicitar também o código do Google Apps Script se a causa puder estar no servidor |
| Alterar modo offline, cache, backup ou restauração | `js/storage.js`, `js/app.js`, `js/ui-modals.js` |
| Alterar busca, filtros, navegação entre abas ou atualização da tela | `js/app.js`, `js/state.js`, `js/ui-cards.js`, `index.html` |
| Alterar cards, exibição de campos, links ou proteção visual de dados sensíveis | `js/ui-cards.js`, `js/config.js`, CSS relacionado |
| Alterar formulários, edição, criação, exclusão ou configurações | `js/ui-modals.js`, `js/app.js`, `js/config.js` |
| Alterar tema, fundo, desfoque, opacidade ou imagem | `js/theme.js`, `js/storage.js`, `js/ui-modals.js`, `css/reset.css` e `index.html` se houver novos elementos |
| Alterar aparência geral, responsividade, componentes, modais ou animações | CSS específico (`css/layout.css`, `css/components.css`, `css/modals.css`, `css/animations.css`, `css/reset.css`) e `index.html` se a estrutura mudar |
| Alterar inicialização ou integração entre módulos | `index.html`, `js/app.js` e os módulos envolvidos |

A tabela indica o ponto de partida, não uma lista fechada. Se a implementação revelar outra dependência, peça o arquivo adicional.

### 1.3 Regras de implementação e entrega

- Faça mudanças pequenas, coesas e compatíveis com os contratos existentes.
- Não remova funcionalidades, campos, validações, suporte offline, backup, proteção de campos sensíveis ou compatibilidade de cabeçalhos sem solicitação explícita.
- Não introduza bibliotecas, frameworks, serviços ou dependências sem necessidade e sem explicar o impacto.
- Não presuma que o nome físico de um arquivo enviado corresponde ao caminho usado no projeto. Confirme a estrutura real antes de renomear ou mover arquivos.
- Após alterar, revise todos os pontos de chamada e dependências afetados.
- Execute os testes/verificações que forem possíveis. Se não puder executar algo (por exemplo, falta de endpoint, credencial, Apps Script ou ambiente de navegador), declare isso claramente e informe o que ainda precisa ser validado.
- Não afirme que algo foi testado se apenas foi inspecionado.
- **Ao final de toda execução que modificar arquivos, gere obrigatoriamente um ZIP contendo todos os arquivos alterados naquela execução.**
- O ZIP deve se chamar exatamente:
  `Painel de Planilhas_Arquivos atualizados.zip`
- Inclua no ZIP os arquivos modificados, preservando sua estrutura relativa de pastas. Não inclua arquivos inalterados, temporários, caches, credenciais ou cópias desnecessárias.
- Se o usuário pedir também os arquivos individualmente, disponibilize-os separadamente; ainda assim, gere o ZIP.
- Se nenhuma alteração de arquivo tiver sido feita, não crie um ZIP vazio. Informe que não houve arquivos alterados.
- Na resposta final, apresente um resumo das mudanças, a lista de arquivos alterados, os testes realizados e eventuais pendências, além do link para o ZIP. Não declare conclusão sem disponibilizar o ZIP quando houve alterações.

---

## 2. Identificação e visão geral

**Nome do projeto:** Painel de Planilhas.

Aplicação web de front-end construída com HTML, CSS e JavaScript em módulos ES (ES Modules). Seu objetivo é visualizar, pesquisar, filtrar e gerenciar registros de três abas de uma planilha do Google Sheets:

- `EMAILS`
- `PROJETOS`
- `SITES`

O painel possui dois modos de operação:

- **Online:** consulta e grava dados por meio de um endpoint do Google Apps Script.
- **Offline:** utiliza dados persistidos no `localStorage` do navegador, sem depender da API para as operações locais.

Também oferece cache de dados online, exportação e importação de backup JSON, tema claro/escuro, imagem de fundo personalizada, controles de desfoque e opacidade, cards, formulários em modal e notificações toast.

### 2.1 Tecnologias e características confirmadas

- HTML5.
- CSS com folhas modulares.
- JavaScript moderno com `import`/`export`.
- `fetch`, `URL`, `Blob`, `localStorage`, `FormData`, `AbortSignal.timeout`, `createImageBitmap`, Canvas e Clipboard API.
- Integração externa com Google Apps Script e Google Sheets.
- Fonte visual externa Plus Jakarta Sans, carregada pelo Google Fonts.
- Não há evidência, nos arquivos analisados, de framework front-end ou gerenciador de pacotes.

---

## 3. Estrutura lógica e relação entre arquivos

A estrutura esperada pelo código é:

```text
Painel de Planilhas/
├── index.html
├── css/
│   ├── reset.css
│   ├── layout.css
│   ├── components.css
│   ├── modals.css
│   └── animations.css
└── js/
    ├── app.js
    ├── config.js
    ├── state.js
    ├── api.js
    ├── storage.js
    ├── theme.js
    ├── ui-cards.js
    └── ui-modals.js
```

**Atenção aos nomes dos arquivos recebidos para análise:** alguns uploads chegaram com nomes como `app(1).js` e `index(1).html`, mas o conteúdo faz referência a `js/app.js` e a estrutura descrita usa `index.html`. Os nomes entre parênteses podem ter sido acrescentados pelo processo de upload para evitar colisões. Antes de renomear, mover ou criar arquivos, confira a estrutura real do projeto. O código HTML aponta para `js/app.js`; o HTML também referencia os CSS dentro de `css/`.

### 3.1 Dependências entre módulos JavaScript

```text
index.html
  └── js/app.js
       ├── config.js
       ├── api.js ───────── config.js
       ├── storage.js ───── config.js
       ├── state.js
       ├── ui-cards.js ──── config.js
       ├── ui-modals.js ─── config.js + ui-cards.js
       └── theme.js

ui-modals.js também recebe callbacks de app.js.
app.js coordena os módulos e conecta eventos do HTML.
```

O CSS é carregado diretamente pelo `index.html`. `reset.css` define variáveis e estilos-base usados pelas outras folhas.

---

## 4. Modelo de dados e configuração central (`js/config.js`)

O objeto `SHEETS` é a fonte central do esquema das três abas. Cada entrada contém:

- `columns`: lista de cabeçalhos esperados e usados pelo front-end;
- `title`: campo que identifica/titula o registro;
- `filter`: campo utilizado no filtro de seleção da aba.

### 4.1 Aba EMAILS

| Propriedade | Valor |
|---|---|
| Nome da aba | `EMAILS` |
| Campo de título | `EMAIL` |
| Campo de filtro | `TIPO_CONTA` |
| Colunas, na ordem configurada | `LETRA`, `EMAIL`, `SENHAS`, `TIPO_CONTA`, `CODIGO_RECUPERACAO` |

### 4.2 Aba PROJETOS

| Propriedade | Valor |
|---|---|
| Nome da aba | `PROJETOS` |
| Campo de título | `Nome do projeto` |
| Campo de filtro | `Status do projeto` |

Colunas, na ordem configurada:

1. `Nome do projeto`
2. `Tipo de projeto`
3. `Linguagem do projeto`
4. `Status do projeto`
5. `Público no git`
6. `Link do github`
7. `Projeto publicado`
8. `Onde foi publicado`
9. `Link do projeto publicado`
10. `Link onde o projeto está hospedado`
11. `Email usado na publicação do projeto`
12. `Credenciais necessárias`

### 4.3 Aba SITES

| Propriedade | Valor |
|---|---|
| Nome da aba | `SITES` |
| Campo de título | `SITES` |
| Campo de filtro | `Categoria` |
| Colunas, na ordem configurada | `SITES`, `Categoria`, `Login`, `Email`, `Usuario`, `Senha`, `Link` |

### 4.4 Campos sensíveis (`SECRETS`)

A lista configurada é:

- `SENHAS`
- `CODIGO_RECUPERACAO`
- `Senha`
- `Credenciais necessárias`

Essa lista é consumida principalmente pela interface de cards e pelos formulários:

- nos cards, o valor é mascarado por padrão e pode ser revelado ou copiado;
- na busca global, esses campos são excluídos;
- nos formulários, os campos são apresentados como inputs do tipo `password`.

**Importante:** isso é proteção de apresentação no front-end, não criptografia nem controle de autorização. Os dados ainda podem estar presentes na resposta da API, no estado JavaScript, no `localStorage` ou no tráfego de rede. Não trate a máscara visual como proteção de segurança suficiente.

### 4.5 Status de projetos (`STATUS`)

Mapeamento atual:

| Texto armazenado | Classe CSS |
|---|---|
| `Em produção` | `prod` |
| `Em desenvolvimento` | `dev` |
| `Pendente` | `pend` |

É utilizado para estilizar o badge do status no card de projeto e para montar as opções do campo de status no formulário.

### 4.6 Chaves de armazenamento (`KEYS`)

| Propriedade | Chave do localStorage |
|---|---|
| `settings` | `painel:settings` |
| `local` | `painel:local` |
| `cache` | `painel:cache` |

Alterar nomes de abas, colunas ou chaves exige avaliar todos os consumidores e a compatibilidade com os dados já salvos e com o Apps Script.

---

## 5. Descrição minuciosa dos arquivos JavaScript

### 5.1 `js/config.js` — esquema e constantes

**Responsabilidade:** centralizar o contrato de dados conhecido pelo front-end.

**Exportações:**

- `SHEETS`: define as abas, seus cabeçalhos, campo de título e campo de filtro.
- `SECRETS`: identifica campos sensíveis para máscara, busca e tipo de input.
- `STATUS`: converte textos de status em classes CSS.
- `KEYS`: define as chaves usadas pelo `localStorage`.

**Cuidados:**

- Uma coluna nova normalmente precisa ser adicionada ao `SHEETS[aba].columns`.
- Verifique também o cabeçalho correspondente na planilha do Google Sheets e no Apps Script.
- Se o campo de título mudar, a criação de cards, a validação do formulário e a filtragem de linhas precisam continuar coerentes.
- Se um novo campo sensível for criado, inclua-o em `SECRETS` e verifique todos os pontos em que ele pode ser exibido, pesquisado, copiado ou enviado.
- `SECRETS` não protege os dados no servidor nem substitui autenticação/autorização.

### 5.2 `js/state.js` — estado global reativo simples

**Estado inicial exportado (`state`):**

| Propriedade | Valor inicial | Uso |
|---|---|---|
| `tab` | `PROJETOS` | Aba atualmente selecionada |
| `query` | `''` | Texto da busca |
| `filter` | `''` | Valor selecionado no filtro da aba |
| `data` | `{}` | Registros carregados por aba |
| `settings` | `{}` | Configurações do painel |
| `source` | `''` | Mensagem sobre a origem/situação dos dados |
| `loading` | `false` | Indica carregamento |
| `stale` | `false` | Indica dados desatualizados/estado de falha online |

**Funções:**

- `subscribe(fn)`: adiciona uma função à lista de ouvintes. A função será chamada quando `setState` for executado.
- `setState(patch)`: aplica `Object.assign` no objeto global e chama todos os ouvintes, passando o próprio `state`.

**Características e cuidados:**

- É um mecanismo reativo artesanal, sem biblioteca de estado.
- `setState` faz atualização rasa; objetos aninhados não são mesclados automaticamente.
- A lista de ouvintes não possui mecanismo de remoção/desinscrição.
- O módulo não valida os dados recebidos.
- Há trechos de `app.js` que também modificam propriedades diretamente; ao mudar o estado, considere como isso afeta a renderização.

### 5.3 `js/api.js` — integração HTTP com Apps Script

**Responsabilidade:** buscar as três abas e executar criação, atualização e limpeza de registros por HTTP.

**Estado interno:**

- `headers`: objeto em memória que armazena, por aba, o nome real da aba e os cabeçalhos retornados pela API. É preenchido durante `fetchAll` e usado para tolerar diferenças de maiúsculas/minúsculas e nomes reais.

**Funções auxiliares:**

- `same(a, b)`: compara dois valores convertidos para string, removendo espaços nas extremidades e ignorando diferenças entre maiúsculas e minúsculas.
- `real(sheet, column)`: procura o cabeçalho real da coluna na aba, usando `same`; se não encontrar, devolve o nome configurado.
- `request(url, options)`: executa `fetch` com timeout de 20 segundos (`AbortSignal.timeout(20000)`), rejeita respostas HTTP não-OK com erro `Falha HTTP <status>`, interpreta JSON e exige `json.sucesso`. Se a API indicar falha, usa `erro`, depois `mensagem`, ou uma mensagem genérica.

**Função exportada `fetchAll({ url, token })`:**

1. Cria um objeto `URL` com o endereço informado.
2. Define o parâmetro de consulta `token`.
3. Faz uma requisição GET.
4. Para cada aba configurada em `SHEETS`, procura a aba correspondente na resposta ignorando diferenças de caixa e espaços.
5. Se a aba não existir, lança erro.
6. Lê `tab.colunas`, aceitando tanto strings quanto objetos de metadados. Para objetos, extrai `c.nome || c.chave`.
7. Guarda em `headers` o nome real da aba e a lista de cabeçalhos.
8. Verifica se todas as colunas obrigatórias de `SHEETS` existem na resposta.
9. Converte os registros para objetos que preservam `_linha` e incluem todas as colunas esperadas. Valores `null` e `undefined` viram string vazia; os demais viram strings.
10. Retorna um objeto indexado pelo nome configurado de cada aba.

**Filtro de registros:** a implementação atual remove linhas cujos campos configurados estão todos vazios (`''`). O histórico de atualização do contexto anterior descreve também uma regra específica para título e valor booleano `false`; porém, o código atualmente recebido de `api.js` termina com `schema.columns.some(c => r[c] !== '')`. Portanto, **não assuma que a regra antiga de exclusão de `"false"` continua implementada**. Se esse comportamento for relevante, confira e teste o código atual e a resposta real do Apps Script.

**Funções auxiliares de escrita:**

- `post(cfg, body)`: envia POST ao endpoint, com `Content-Type: text/plain;charset=utf-8`, serializando `{ token, ...body }` em JSON.
- `pairs(sheet, values)`: converte um objeto de valores em uma lista de pares `{ cabecalho, valor }`, utilizando o cabeçalho real quando conhecido.
- `tabName(sheet)`: usa o nome real da aba retornado pela API; se ainda não houver, usa o nome configurado.

**Funções exportadas:**

- `createRow(cfg, sheet, values)`: POST com `acao: 'criar'`, `sheet` e `valores`.
- `updateRow(cfg, sheet, linha, values)`: POST com `acao: 'atualizar'`, `sheet`, `linha` e `alteracoes`.
- `clearRow(cfg, sheet, linha)`: POST com `acao: 'limpar'`, `sheet` e `linha`.

**Contrato de resposta GET conhecido:**

```json
{
  "sucesso": true,
  "totalAbas": 3,
  "abas": [
    {
      "nome": "EMAILS",
      "id": 0,
      "totalRegistros": 20,
      "colunas": [
        { "chave": "LETRA", "nome": "LETRA", "indice": 1 }
      ],
      "registros": [
        { "_linha": 2, "LETRA": "A", "EMAIL": "..." }
      ]
    }
  ]
}
```

O exemplo é ilustrativo do formato documentado; não representa dados reais nem garante que todos os metadados sejam usados pelo front-end.

**Contrato POST conhecido:**

- `Content-Type: text/plain;charset=utf-8`;
- corpo JSON com `token`, `acao`, `sheet` e dados da operação;
- ações aceitas pelo front-end: `criar`, `atualizar`, `limpar`;
- pares de valores no formato `{ cabecalho, valor }`;
- criação usa `valores`; atualização usa `linha` e `alteracoes`; exclusão/limpeza usa `linha`.

**Dependência externa não incluída:** o código do Google Apps Script não está entre os arquivos analisados. Para mudar regras de negócio, autenticação, validação, escrita na planilha ou formato da resposta, peça o código do Apps Script e confira o contrato dos dois lados. Não invente o comportamento do servidor.

### 5.4 `js/storage.js` — persistência, cache e backup

**Configuração padrão (`defaults`):**

```js
{
  mode: 'offline',
  url: '',
  token: '',
  theme: 'dark',
  background: '',
  blur: 14,
  opacity: 72
}
```

**Funções auxiliares:**

- `read(key)`: lê um item do `localStorage` e tenta interpretar JSON; em erro, retorna `null`.
- `write(key, value)`: serializa para JSON e grava; em erro, lança mensagem de armazenamento cheio ou bloqueado.
- `emptyData()`: monta um objeto com todas as abas configuradas e arrays vazios.

**Funções exportadas:**

- `loadSettings()`: combina os valores padrão com o objeto salvo em `painel:settings`.
- `saveSettings(settings)`: salva as configurações.
- `loadCache()`: lê `painel:cache`.
- `saveCache(data)`: grava o valor recebido em `painel:cache`.
- `loadLocal()`: carrega `painel:local`; se não houver dados, cria a estrutura vazia das abas e salva. Não cria registros fictícios.
- `saveLocal(sheet, linha, values)`: cria, atualiza ou exclui um registro:
  - sem `linha`: cria registro, calcula `_linha` como o maior `_linha` existente mais um (com base mínima 1) e acrescenta os valores;
  - com `linha` e `values`: atualiza o registro cuja `_linha` corresponda;
  - com `linha` e `values` nulo/falsy: remove o registro correspondente.
- `exportBackup(data)`: cria um Blob JSON formatado, gera URL temporária, dispara download com nome `backup-painel-AAAA-MM-DD.json` e revoga a URL após um segundo.
- `importBackup(file)`: lê o arquivo, interpreta JSON, exige arrays para todas as abas configuradas e objetos em cada registro; normaliza os registros para conter `_linha` começando em 2 e somente as colunas configuradas, convertendo valores ausentes em strings vazias; grava em `painel:local`.

**Observações importantes:**

- O modo offline é o padrão inicial.
- Cache e dados offline são armazenamentos distintos.
- A importação de backup é validada pela presença das três abas e por registros do tipo objeto; não há validação sofisticada de tipos, tamanho ou origem.
- O backup exportado pela interface contém o objeto de dados fornecido a `exportBackup`, não configurações, URL ou token.
- A segurança e a capacidade do `localStorage` dependem do navegador e da origem.
- Não confundir exclusão (`clearRow` no servidor) com remoção local; os mecanismos são diferentes.

### 5.5 `js/theme.js` — tema e processamento de imagem

**Função `applyTheme({ theme, background, blur, opacity })`:**

- define `document.documentElement.dataset.theme`;
- aplica `--blur` em pixels;
- aplica `--opacity` como número entre 0 e 1, dividindo o valor recebido por 100;
- configura a imagem de fundo do elemento `#bg`; quando não há imagem, limpa `backgroundImage`.

**Função assíncrona `readImage(file)`:**

1. Cria um bitmap a partir do arquivo.
2. Calcula escala para que a maior dimensão não ultrapasse 1600 pixels, sem ampliar imagens menores.
3. Desenha a imagem em Canvas.
4. Converte o resultado para JPEG em qualidade 0.8 e retorna Data URL.

A função reduz dimensões e comprime a imagem para facilitar armazenamento no `localStorage`. Não há, no código analisado, tratamento explícito de orientação EXIF, validação de tamanho antes de decodificar ou tratamento customizado de falhas de Canvas.

### 5.6 `js/ui-cards.js` — criação de elementos e cards

**Função exportada `el(tag, props = {}, ...children)`:**

- cria elemento HTML com `document.createElement`;
- aplica `props` por `Object.assign`;
- adiciona filhos que sejam truthy;
- retorna o elemento.

**Auxiliares:**

- `button(text, onclick, extra)`: cria botão com classes `btn small` e classe extra opcional.
- `isUrl(value)`: considera URL válida para exibição de link se começar com `http://` ou `https://`.
- `link(text, href)`: cria link externo apenas se `isUrl` retornar verdadeiro; abre em nova aba e usa `rel="noopener noreferrer"`.
- `field(label, value, notify)`: cria campo visual. Se o rótulo estiver em `SECRETS`, mascara o valor, cria botão para revelar/ocultar e botão para copiar via Clipboard API. Em caso de falha ao copiar, chama `notify` com orientação para usar localhost ou HTTPS.

**Função interna `card(sheet, record, actions)`:**

- obtém o título e as colunas por `SHEETS`;
- cria um `article.card.glass` com o título ou `Sem nome`;
- para `PROJETOS`, exibe badge de status, tags de tipo e linguagens (linguagens são separadas por vírgula), além de links para GitHub, site publicado e painel de hospedagem;
- evita duplicar nos campos comuns os dados já apresentados como título, status, tipo, linguagem e links válidos;
- para as demais colunas preenchidas, cria campos por `field`;
- adiciona botão Editar e Excluir;
- desabilita esses botões quando `actions.readOnly` for verdadeiro;
- em abas diferentes de `PROJETOS`, adiciona link `Abrir site` usando `record.Link` quando for URL HTTP(S).

**Função exportada `renderCards(container, state, actions)`:**

- se `state.loading`, exibe três skeletons e encerra;
- aplica o filtro exato pela coluna definida em `SHEETS[tab].filter`;
- aplica busca textual sem diferenciar maiúsculas/minúsculas em todas as colunas não sensíveis;
- renderiza os cards encontrados;
- se não houver resultado, mostra mensagem vazia.

**Cuidados:**

- A busca não inclui campos listados em `SECRETS`.
- O filtro é por igualdade exata.
- A função `link` não valida se a URL é segura além do prefixo HTTP(S).
- O `card` é interno; mudanças em sua apresentação devem preservar os callbacks esperados por `app.js`.

### 5.7 `js/ui-modals.js` — formulários e diálogos

Importa `SHEETS`, `SECRETS`, `STATUS` e a função `el` de `ui-cards.js`.

**Auxiliares:**

- `modal()`: obtém `#modal`.
- `button(textContent, props)`: cria botão padrão.
- `labeled(text, control)`: envolve controle em `label`.
- `open(title, fields, submitText, onSubmit, extra)`: monta formulário dentro do `<dialog>`, adiciona botões extras, Cancelar e enviar; impede submissão padrão, desabilita o botão durante o callback e fecha o modal se o callback não retornar `false`.

**Funções exportadas:**

- `openRecord(sheet, record, onSave)`:
  - gera um controle para cada coluna de `SHEETS[sheet]`;
  - preenche valores existentes ou string vazia;
  - para `Status do projeto`, cria `<select>` com valores vazios, status conhecidos e valor atual;
  - para as demais colunas, cria input `text` ou `password` se a coluna estiver em `SECRETS`;
  - define `name`, valor e obrigatoriedade do campo de título;
  - chama `onSave(Object.fromEntries(FormData))`.
- `confirmDialog(message, onConfirm)`: abre um diálogo de confirmação usando o mesmo construtor de formulário. A operação real depende do callback recebido.
- `openSettings(settings, { save, exportData, importData, readImage })`:
  - constrói campos de URL da API, token, tema, URL de fundo, upload de imagem, desfoque e opacidade;
  - permite remover imagem de fundo;
  - permite exportar backup;
  - permite selecionar arquivo JSON para importar;
  - ao salvar, combina dados do formulário com configurações existentes, remove espaços de URL/token e resolve a imagem de fundo usando upload, URL digitada ou imagem anterior;
  - chama `save(next)`;
  - delega importação e exportação aos callbacks recebidos.

**Cuidados:**

- A validação do formulário é limitada; o título é obrigatório.
- O token é um input `password`, mas ainda é persistido nas configurações locais.
- `openSettings` pressupõe que `settings.background` seja string.
- Ao alterar campos de configuração, mantenha o formato esperado por `storage.js` e `theme.js`.

### 5.8 `js/app.js` — orquestração da aplicação

Este é o ponto de integração principal. Importa configuração, API, armazenamento, estado, interface de cards, modais e tema.

**Auxiliares e estado privado:**

- `$ (id)`: atalho para `document.getElementById`.
- `timer`: controla o tempo da notificação.
- `notify(message)`: escreve mensagem em `#toast`, aplica classe `show` e remove a classe após 3500 ms.
- `readOnly()`: retorna verdadeiro quando o modo é online e o painel está carregando ou marcado como desatualizado (`stale`).
- `loadId`: contador para ignorar respostas de carregamentos antigos.
- `saving`: trava simples para impedir duas gravações simultâneas.

**Função `load()`:**

- incrementa `loadId` e captura o identificador daquela execução;
- no modo offline, carrega `storage.loadLocal()`, atualiza origem, estado de carregamento e `stale`;
- no modo online, marca carregamento, exige URL, chama `api.fetchAll(settings)`;
- ignora resposta se outra carga mais recente já começou;
- em sucesso, atualiza os dados, marca estado não desatualizado, informa sincronização e salva cache associado à URL;
- em falha, ignora erro de carga antiga, lê cache e só o utiliza se a URL armazenada coincidir com a URL atual; atualiza estado como desatualizado/somente leitura e exibe notificação.

**Função `persist(tab, linha, values)`:**

- bloqueia concorrência usando `saving`;
- no modo offline, chama `storage.saveLocal`;
- no modo online, impede gravação se `readOnly()` for verdadeiro;
- sem linha, chama `api.createRow`;
- com linha e valores, chama `api.updateRow`;
- com linha e valores nulos, chama `api.clearRow`;
- após gravação online, executa `load()` para atualizar os dados;
- exibe notificação de sucesso ou erro e sempre libera a trava.

**Objeto `actions`:**

- `notify`: expõe notificação para os cards;
- getter `readOnly`: expõe o estado somente leitura;
- `edit(record)`: abre edição para a aba atual e persiste usando `_linha`;
- `remove(record)`: abre confirmação e, ao confirmar, persiste remoção/limpeza.

**Outras funções e fluxos:**

- `saveSettings(settings)`: persiste configurações, atualiza estado, aplica tema e recarrega dados; retorna booleano de sucesso.
- `render()`: reconstrói abas com contagem, atualiza filtro com opções únicas da coluna configurada, sincroniza controles de modo e origem, controla disponibilidade dos botões e chama `renderCards`.
- `subscribe(render)`: registra renderização como ouvinte do estado.
- Eventos:
  - `#search` atualiza `query`;
  - `#filter` atualiza `filter`;
  - `#mode` salva o novo modo;
  - `#sync` chama `load`;
  - `#new` abre formulário para novo registro na aba atual;
  - `#settings` abre configurações e injeta callbacks para salvar, ler imagem, exportar e importar backup.
- Inicialização:
  - carrega configurações;
  - aplica tema;
  - chama `load()`.

**Pontos de atenção:**

- A exclusão online chama `clearRow`; o nome sugere limpeza da linha, não necessariamente exclusão física. O efeito exato depende do Apps Script.
- O bloqueio de gravação online durante carregamento ou cache desatualizado evita usar números de linha de dados antigos.
- A proteção `saving` é global e impede duas gravações simultâneas.
- `load()` captura configurações no início; alterações de configuração durante uma chamada devem ser consideradas ao revisar concorrência.
- Se uma tarefa envolver regras de negócio do servidor, este arquivo não é suficiente: solicite o Apps Script.

---

## 6. Descrição minuciosa dos arquivos CSS

### 6.1 `css/reset.css` — reset, variáveis e base visual

- Aplica `box-sizing: border-box`, margem zero e padding zero para todos os elementos e pseudo-elementos.
- Define variáveis de tema no `:root` para o tema escuro:
  - `--bg`: fundo;
  - `--surface`: componentes RGB da superfície;
  - `--text`: texto principal;
  - `--muted`: texto secundário;
  - `--accent` e `--accent-text`: cor de destaque e texto sobre destaque;
  - `--ok`, `--warn`, `--wait`: estados visuais;
  - `--line`: bordas/divisórias;
  - `--opacity`: transparência dos painéis;
  - `--blur`: desfoque;
  - `--radius`: arredondamento.
- Sob `:root[data-theme="light"]`, substitui as cores principais para o tema claro.
- Define altura mínima, fonte, tamanho e cores do `body`.
- Faz controles de formulário e botões herdarem fonte e cor.
- Define cor de links.
- Aplica contorno de foco visível com `:focus-visible`.
- A classe `.glass` aplica fundo translúcido, blur e borda.

**Dependências:** `theme.js` altera `data-theme`, `--blur` e `--opacity`; os demais CSS consomem as variáveis.

### 6.2 `css/layout.css` — estrutura e responsividade

- `#bg`: plano de fundo fixo que cobre a janela, fica atrás do conteúdo e usa gradiente radial.
- `.header` e `.main`: largura máxima de 1200 px, com margens automáticas e espaçamento.
- `.header`: layout flexível, quebra de linha, alinhamento e padding.
- `.header h1`: tamanho e peso do título.
- `.actions` e `.toolbar`: grupos flexíveis com espaçamento e quebra de linha.
- `.tabs`: navegação horizontal com rolagem quando necessário.
- `.toolbar`: margem vertical; o campo de busca cresce e tem largura flexível.
- `.grid`: grade responsiva com colunas automáticas e largura mínima aproximada de 320 px (limitada à largura disponível).
- Em telas até 600 px, ações, select do filtro e botão da toolbar ocupam a largura disponível.

### 6.3 `css/components.css` — componentes reutilizáveis

- Botões, inputs, selects e textareas: borda, raio, padding e fundo translúcido.
- `.btn`: cursor e peso da fonte.
- `.btn.primary`: cor de destaque e texto contrastante.
- `.btn.danger`: cor de estado de espera/alerta.
- `.btn.small`: versão compacta.
- `.btn:disabled`: opacidade reduzida e cursor bloqueado.
- `option`: fundo baseado no tema.
- `.tab`: aparência de aba e comportamento de cursor.
- `.tab[aria-current="true"]`: destaque da aba ativa.
- `.card`: grid interno, padding, espaçamento e largura mínima.
- `.card h2`: tamanho e quebra de texto.
- `.row`: flex com quebra e alinhamento.
- `.badge`: formato de cápsula, borda e peso.
- `.badge.prod`, `.badge.dev`, `.badge.pend`: cores de status.
- `.tag`: etiqueta com fundo e bordas arredondadas.
- `.field`: organização vertical de rótulo e valor.
- `.field small` e `.muted`: texto secundário.
- `.value`: permite quebra de conteúdo longo.
- `.empty`: estado vazio centralizado.
- `#toast`: notificação fixa na parte inferior, centralizada, com contraste e prioridade de camada.
- `#toast.show`: torna a notificação visível.

### 6.4 `css/modals.css` — diálogos

- `dialog`: largura máxima de 620 px, largura adaptável, altura máxima de 90vh, rolagem, padding, borda arredondada e cor de texto.
- `dialog.glass`: superfície translúcida.
- `dialog::backdrop`: camada escura atrás do modal.
- `dialog form`: organização em grid com espaçamento.
- `dialog label`: rótulo e controle em coluna.
- Inputs e selects do modal ocupam toda a largura.
- `dialog footer`: botões alinhados à direita, com quebra de linha.

### 6.5 `css/animations.css` — transições e animações

- Botões e abas têm transição de filtro e transformação.
- Hover aumenta brilho.
- Clique em botão reduz ligeiramente a escala.
- Toast faz transição de opacidade.
- Dialog aberto recebe animação `open` de entrada com deslocamento vertical e opacidade.
- Skeleton usa animação `pulse`.
- `@media (prefers-reduced-motion: reduce)` desativa animações e transições para usuários que preferem movimento reduzido.

---

## 7. Estrutura HTML (`index.html`)

O HTML define a estrutura que `app.js` espera encontrar. IDs são contratos entre HTML e JavaScript.

### 7.1 Elementos principais

| Seletor/ID | Papel |
|---|---|
| `#bg` | Plano de fundo customizável |
| `.header` | Cabeçalho |
| `#source` | Mensagem de origem/sincronização |
| `#mode` | Seleção entre offline e online |
| `#sync` | Botão de sincronização |
| `#settings` | Abre configurações |
| `#tabs` | Abas criadas dinamicamente |
| `#search` | Campo de busca |
| `#filter` | Filtro criado dinamicamente |
| `#new` | Criação de registro |
| `#grid` | Área de cards |
| `#modal` | Dialog reutilizado por formulários e confirmações |
| `#toast` | Notificações |

### 7.2 Carregamento

- `lang="pt-BR"`, viewport responsivo e título `Painel de Planilhas`.
- Carrega Plus Jakarta Sans pelo Google Fonts.
- Carrega, nesta ordem, `css/reset.css`, `css/layout.css`, `css/components.css`, `css/modals.css` e `css/animations.css`.
- O script principal é carregado como módulo: `js/app.js`.

**Contrato crítico:** se IDs forem renomeados ou elementos removidos, ajuste todos os seletores e eventos correspondentes em `app.js`, `theme.js`, `ui-cards.js` e `ui-modals.js`.

---

## 8. Fluxos funcionais completos

### 8.1 Inicialização

1. O navegador interpreta `index.html` e carrega CSS.
2. O módulo `js/app.js` importa os módulos necessários.
3. `storage.loadSettings()` recupera configurações e combina com defaults.
4. `applyTheme()` aplica tema, fundo, blur e opacidade.
5. `load()` escolhe o modo atual:
   - offline: carrega `painel:local`;
   - online: consulta Apps Script e atualiza cache.
6. A renderização é acionada por `setState`/`subscribe`.

### 8.2 Modo offline

1. O usuário seleciona Offline.
2. `saveSettings` persiste o modo.
3. `load` chama `storage.loadLocal`.
4. Criação, edição e exclusão chamam `storage.saveLocal`.
5. A interface recebe o novo objeto de dados pelo estado.

Não há sincronização automática dos dados offline com a planilha documentada no código analisado. Não prometa sincronização posterior sem implementar e testar esse recurso.

### 8.3 Modo online

1. O usuário configura URL e token do Apps Script.
2. `load` exige URL e chama `api.fetchAll`.
3. A API valida resposta, abas e colunas.
4. Os registros são normalizados e apresentados.
5. O cache é salvo junto da URL usada.
6. Se a consulta falhar, um cache da mesma URL pode ser exibido em estado somente leitura.
7. Edição, criação e exclusão ficam bloqueadas durante carregamento ou quando os dados estão desatualizados.
8. Após escrita bem-sucedida, o painel recarrega os dados.

### 8.4 Busca e filtro

- A busca é textual, sem diferenciar maiúsculas/minúsculas.
- Pesquisa em todas as colunas configuradas, exceto as presentes em `SECRETS`.
- O filtro é específico da aba e usa o campo `filter` configurado em `SHEETS`.
- O filtro exige igualdade exata.
- As opções do select são valores únicos e não vazios encontrados nos dados da aba atual.

### 8.5 Criação, edição e exclusão

- Criação: botão Novo registro → `openRecord` sem registro → callback `persist(tab, null, values)`.
- Edição: botão Editar do card → `actions.edit` → `openRecord` com registro → callback usando `_linha`.
- Exclusão: botão Excluir → `confirmDialog` → callback `persist(tab, _linha, null)`.
- No modo offline, as operações alteram `painel:local`.
- No modo online, as operações chamam o endpoint Apps Script e recarregam os dados.

### 8.6 Backup e restauração

- Exportação: gera arquivo JSON dos dados atuais.
- Importação: lê JSON, verifica as três abas e normaliza os registros; exige confirmação do usuário antes de substituir os dados locais.
- Após importar, o app muda para modo offline e notifica sucesso.
- A restauração não grava diretamente na planilha online.

### 8.7 Aparência

- Tema claro/escuro via atributo `data-theme`.
- Fundo pode ser URL ou imagem enviada.
- Upload é reduzido para no máximo 1600 px na maior dimensão e convertido em JPEG.
- Blur e opacidade dos cards são controlados por variáveis CSS.

---

## 9. Contratos e invariantes que devem ser preservados

1. Os nomes das abas e os cabeçalhos devem corresponder ao que a API/planilha disponibiliza.
2. `SHEETS` é a fonte central dos nomes e campos esperados.
3. Os registros normalizados devem manter `_linha`, pois edição e exclusão online dependem desse valor.
4. Os nomes de colunas usados como propriedades dos objetos precisam permanecer consistentes em API, cards, formulários e armazenamento.
5. Campos sensíveis devem continuar fora da busca e mascarados por padrão na interface.
6. O modo offline não deve depender da API.
7. Cache online só pode ser utilizado para a mesma URL que o originou, conforme a implementação atual.
8. Dados de cache desatualizados não devem permitir gravação online.
9. A resposta de escrita deve manter o formato de sucesso/erro esperado por `request`.
10. O modal depende do elemento `<dialog id="modal">`.
11. `app.js` depende dos IDs definidos no HTML.
12. Os nomes e caminhos reais dos arquivos devem ser verificados antes de operações de movimentação ou renomeação.

---

## 10. Limites do conhecimento atual e arquivos externos que podem ser necessários

Os arquivos recebidos permitem descrever o front-end, mas não comprovam detalhes de serviços externos ou da estrutura completa de implantação.

Solicite ao usuário, quando a tarefa exigir:

- **Código do Google Apps Script:** necessário para confirmar autenticação, validações, regras de negócio, comportamento de `limpar`, mapeamento de linhas, escrita real, tratamento de erros e contrato completo da API.
- **Planilha Google Sheets ou exportação dos cabeçalhos:** necessária para conferir nomes reais, ordem, tipos e dados de exemplo sem inventar estrutura.
- **Árvore de diretórios atual:** necessária para resolver diferenças entre nomes enviados (`app(1).js`, `index(1).html`) e caminhos esperados (`js/app.js`, `index.html`).
- **`package.json`, scripts de build ou configuração de hospedagem:** somente se existirem e a tarefa envolver build, dependências ou deploy. Não há evidência desses arquivos no conjunto analisado.
- **Logs e resposta real da API:** necessários para diagnosticar erros de sincronização que não possam ser reproduzidos apenas pela leitura do front-end.
- **Arquivos adicionais referenciados pelo projeto:** peça-os sempre que aparecer import, link, chamada ou dependência não coberta pelo material disponível.

Não conclua que esses arquivos inexistem; apenas registre que não foram fornecidos no conjunto analisado.

---

## 11. Histórico técnico conhecido e divergências a verificar

O contexto anterior fornecido pelo projeto registra estas alterações:

1. **Metadados de colunas:** adaptação para aceitar `tab.colunas` como array de objetos `{ chave, nome, indice }`, usando `nome || chave`, além de strings.
2. **Remoção de dados fictícios:** inicialização offline passou a criar arrays vazios em vez de registros de exemplo.
3. **Filtragem de linhas vazias:** histórico descreve regra para ignorar linhas sem título e valores vazios/`false`.

**Divergência importante:** o `api.js` atualmente analisado confirma os itens 1 e 2 (em conjunto com `storage.js`), mas seu filtro final visível é `schema.columns.some(c => r[c] !== '')`. Essa condição mantém um registro se qualquer coluna configurada for diferente de string vazia; o booleano `false` é convertido para string `"false"` e, portanto, conta como preenchido. A regra histórica de descartar especificamente `"false"` e exigir título preenchido não está presente nessa expressão. Se a correção de linhas vazias for solicitada, confirme a regra desejada e implemente/teste explicitamente, sem assumir que o histórico descreve o estado atual.

---

## 12. Checklist para toda alteração

### Antes de editar
- [ ] Li este contexto.
- [ ] Identifiquei o fluxo e os módulos envolvidos.
- [ ] Solicitei os arquivos necessários, inclusive dependências ainda não fornecidas.
- [ ] Confirmei nomes e caminhos reais.
- [ ] Identifiquei contratos e riscos de regressão.

### Durante a edição
- [ ] Mantive compatibilidade entre os módulos.
- [ ] Preservei os dados e campos existentes.
- [ ] Não expus credenciais.
- [ ] Atualizei documentação/contexto se a arquitetura ou os contratos mudaram.
- [ ] Não alterei arquivos fora do escopo sem justificativa.

### Antes de entregar
- [ ] Revisei o diff/arquivos alterados.
- [ ] Executei testes ou verificações possíveis.
- [ ] Registrei limitações e testes não executados.
- [ ] Preparei o ZIP com todos os arquivos alterados.
- [ ] Usei exatamente o nome `Painel de Planilhas_Arquivos atualizados.zip`.
- [ ] Informei o link do ZIP e o resumo da entrega.

---

## 13. Regra final de continuidade

Este documento é a memória técnica inicial do projeto, não uma autorização para trabalhar no escuro. A IA deve usá-lo para reduzir leituras repetidas e consumo de contexto, mas deve abrir os arquivos-fonte relevantes antes de modificá-los. Sempre que precisar de mais informação, deve pedir os arquivos adicionais ao usuário, mesmo que isso ocorra depois de já ter iniciado a análise. O objetivo é evitar releitura indiscriminada sem sacrificar precisão, segurança ou integridade do projeto.
