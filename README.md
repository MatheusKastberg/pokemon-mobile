# Pokémon Aleatório

Aplicativo mobile (Ionic + Angular) que sorteia e consulta Pokémon reais na **PokéAPI**,
com duas telas independentes de busca, tratamento de carregamento e erros, e uma interface
temática inspirada na Pokéball.

---

## Objetivo

Construir um aplicativo funcional que consulte a PokéAPI e exiba o Pokémon encontrado —
imagem (`sprites.front_default`), nome e peso em quilogramas — com uma experiência de uso
clara tanto em celular quanto em desktop.

O projeto atende a dois requisitos centrais:

1. **Busca aleatória** — sorteia um identificador entre **1 e 100** (inclusive) e busca o Pokémon correspondente.
2. **Busca manual** — permite pesquisar um Pokémon específico pelo **nome** ou pelo **ID**.

As duas telas do aplicativo são **totalmente independentes**: cada uma possui seu próprio
resultado, seu próprio indicador de carregamento e seu próprio tratamento de erro. Buscar na
uma tela **nunca** altera o Pokémon exibido na outra.

---

## Funcionalidades

| # | Funcionalidade | Detalhamento |
|---|----------------|--------------|
| 1 | Tela "Pokémon Aleatório" | Botão **Buscar Pokémon** sorteia um ID de 1 a 100 e exibe o Pokémon. |
| 2 | Tela "Outro Pokémon" | Botão **Buscar Outro Pokémon**, com estado totalmente independente da primeira tela. |
| 3 | Busca manual por nome ou ID | Campo "Nome ou ID" + botão **Pesquisar** nas duas telas (ex.: `pikachu` ou `25`). |
| 4 | Sorteio de ID entre 1 e 100 | Inteiro aleatório com ambos os limites inclusivos, gerado pelo serviço. |
| 5 | Imagem real do Pokémon | Exibida a partir de `sprites.front_default`, devolvido pela própria API. |
| 6 | Peso em quilogramas | Valor da API convertido de hectogramas para kg (divisão por 10). |
| 7 | Indicador de carregamento | Spinner no botão, painel "Buscando Pokémon..." e botão desabilitado durante a requisição. |
| 8 | Tratamento de erro | Mensagem amigável (sem erro técnico) e botão "Tentar novamente". |
| 9 | Validação da busca manual | Termo vazio, ID fora da faixa de 1 a 100 e nomes com caracteres inválidos são recusados antes da requisição. |
| 10 | Navegação por abas | Duas abas com ícones e nomes coerentes; os dados de cada aba são preservados ao trocar de tela. |
| 11 | Interface responsiva | Layout adaptado a celular e desktop, com suporte a tema claro e escuro. |
| 12 | Acessibilidade | Textos alternativos, `aria-live`, `role="alert"`, ícones decorativos com `aria-hidden` e contraste adequado. |

---

## Tecnologias

- **Ionic Framework 9** (`@ionic/angular`) — componentes, navegação e tema.
- **Angular 22** — framework, rotas e injeção de dependências.
- **TypeScript 6** — tipagem estática.
- **RxJS 7** — `Observable` para o consumo da API.
- **Angular `HttpClient`** — camada de comunicação HTTP.
- **Vitest + jsdom** — testes unitários executados pelo builder `@angular/build:unit-test`.
- **ESLint + angular-eslint** — análise estática e lint de templates.
- **Capacitor 9** — configuração base para empacotamento mobile (nenhuma plataforma nativa incluída).

### Arquitetura: NgModules (sem Standalone)

Todo o projeto usa a arquitetura clássica de **NgModules**, conforme solicitado — **nenhum
componente standalone**:

- `AppModule` (`src/app/app.module.ts`) é o módulo raiz. Ele declara o `AppComponent`,
  importa o `BrowserModule`, o `HttpClientModule` (necessário para o `HttpClient`), o
  `IonicModule.forRoot()` e o `AppRoutingModule`.
- Cada tela possui um **módulo próprio** que declara o componente da página e importa os
  módulos de que ela precisa (`IonicModule`, `CommonModule`, `FormsModule` e o módulo do
  cartão compartilhado).
- As telas são carregadas sob demanda (*lazy loading*) por `loadChildren` dentro de
  `TabsPageRoutingModule`, cada uma com seu próprio `*-routing.module.ts`.
- Os componentes são declarados explicitamente com `standalone: false`.

```ts
@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, PokemonCardModule, PokemonAleatorioPageRoutingModule],
  declarations: [PokemonAleatorioPage],
})
export class PokemonAleatorioPageModule {}
```

---

## API utilizada

- **PokéAPI** — API pública e gratuita: <https://pokeapi.co>
- **Endpoint de busca por ID:** `GET https://pokeapi.co/api/v2/pokemon/{id}`
- **Endpoint de busca por nome:** `GET https://pokeapi.co/api/v2/pokemon/{nome}`
  (o nome é enviado em minúsculas, como a API exige — `pikachu`).

Exemplo de resposta (trecho) para `GET https://pokeapi.co/api/v2/pokemon/25`:

```json
{
  "id": 25,
  "name": "pikachu",
  "weight": 60,
  "height": 4,
  "sprites": {
    "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png"
  }
}
```

O serviço (`src/app/services/pokemon.service.ts`) é o único ponto do aplicativo que conhece a
API. Ele usa `HttpClient` com `Observable`, converte a resposta no modelo de exibição e traduz
falhas técnicas (rede, 404, 500) em **mensagens amigáveis** para o usuário.

### Conversão do peso

A PokéAPI informa o peso em **hectogramas (hg)**. Como 1 hg = 0,1 kg, o peso exibido na tela
é obtido dividindo o valor da API por **10**:

| Valor da API | Peso exibido |
|--------------|--------------|
| 60 hg (Pikachu) | **6,0 kg** |
| 69 hg (Bulbasaur) | **6,9 kg** |
| 950 hg (Ninetales) | **95,0 kg** |

A conversão acontece no serviço (`pesoKg: resposta.weight / 10`) e a formatação para o padrão
brasileiro (vírgula decimal) é feita no template com o pipe `number` e o locale `pt-BR`.

---

## Organização das pastas

```
pokemon-mobile/
├── src/
│   ├── app/
│   │   ├── app.component.*          # Componente raiz (<ion-app> + <ion-router-outlet>)
│   │   ├── app.module.ts            # Módulo raiz (HttpClientModule, IonicModule, rotas)
│   │   ├── app-routing.module.ts    # Carregamento lazy do container de abas
│   │   ├── interfaces/
│   │   │   └── pokemon.interface.ts # Contratos: RespostaPokemonApi e Pokemon
│   │   ├── services/
│   │   │   └── pokemon.service.ts   # Comunicação com a PokéAPI (HttpClient + Observable)
│   │   ├── pages/
│   │   │   ├── tabs/                # Container das abas (rotas das duas telas)
│   │   │   ├── pokemon-aleatorio/   # Tela 1 — "Pokémon Aleatório"
│   │   │   └── outro-pokemon/       # Tela 2 — "Outro Pokémon"
│   │   ├── shared/
│   │   │   └── pokemon-card/        # Componente apresentacional do cartão (sem estado)
│   │   └── styles/
│   │       └── shared.scss          # Linguagem visual compartilhada (Pokéball, botões, estados)
│   ├── theme/
│   │   └── variables.scss           # Paleta Ionic (Pokéball) + tokens + tema escuro
│   ├── global.scss                  # CSS global do Ionic + estilos base
│   ├── locale.ts                    # Registro do locale pt-BR (formatação dos números)
│   ├── environments/                # Configurações de ambiente
│   └── ...
├── capacitor.config.ts              # Configuração do Capacitor
├── angular.json                     # Configuração de build, testes e lint
└── package.json
```

**Separação de responsabilidades:**

- **pages/** — telas (componentes declarados em NgModules) e seus templates/estilos.
- **services/** — acesso à API, sorteio de ID, conversão de peso e validação do termo de busca.
- **interfaces/** — contratos de dados (`RespostaPokemonApi` e `Pokemon`).
- **styles/** — estilos globais compartilhados; o visual específico de cada tela fica no `*.page.scss` da página.

---

## Pré-requisitos

- **Node.js** versão 22.22.3 ou superior (o projeto foi validado com Node 24).
- **npm** 10 ou superior.
- Conexão com a internet para consultar a PokéAPI.
- (Opcional) **Ionic CLI** global, caso queira usar `ionic serve`: `npm install -g @ionic/cli`.

## Instalação e execução

```bash
# 1. Instalar as dependências
npm install

# 2. Iniciar o servidor de desenvolvimento
npm start          # equivalente a: npx ng serve
```

O aplicativo fica disponível em `http://localhost:8100` (ou na porta indicada pelo terminal).

Com a Ionic CLI global instalada, o comando abaixo também funciona:

```bash
ionic serve
```

### Outros comandos

```bash
npm run build      # build de produção (saída em www/)
npm test           # testes unitários (modo watch)
npx ng test --watch=false   # testes unitários em execução única
npm run lint       # ESLint + lint de templates
```

---

## Como testar as duas telas

### Tela 1 — "Pokémon Aleatório"

1. Abra o aplicativo e confirme que a primeira aba está selecionada.
2. Toque em **Buscar Pokémon**.
   - Deve aparecer o indicador de carregamento e o botão deve ficar desabilitado.
   - Ao final, o cartão exibe a imagem, o nome, o ID e o peso em kg de um Pokémon real.
3. Toque novamente em **Buscar Pokémon**: um novo Pokémon deve ser sorteado (o ID exibido no
   cartão pode mudar).

### Tela 2 — "Outro Pokémon"

1. Troque para a segunda aba (ícone de embaralhamento).
2. O estado inicial deve estar vazio ("Ainda não há sorteio aqui") — prova de que a tela é
   independente.
3. Toque em **Buscar Outro Pokémon** e confirme a exibição do resultado.
4. Volte para a primeira aba: o Pokémon sorteado anteriormente **deve continuar na tela**.

### Busca manual (nas duas telas)

1. No campo "Nome ou ID", digite um nome (ex.: `pikachu`) ou um ID (ex.: `25`).
2. Toque em **Pesquisar** (ou pressione Enter no campo).
3. O Pokémon correspondente deve ser exibido.
4. Testes de validação:
   - Termo vazio → mensagem "Informe o nome ou o ID do Pokémon que você quer encontrar."
   - ID fora da faixa (ex.: `999`) → mensagem "O ID deve estar entre 1 e 100."
   - Nome com números/espaços (ex.: `pika chu`) → mensagem orientando a usar apenas letras ou um ID de 1 a 100.
   - Pokémon inexistente (ex.: `pikachuu`) → mensagem "Esse Pokémon não foi encontrado na PokéAPI."

### Tratamento de erro

Desative a conexão de rede (ou bloqueie `pokeapi.co`) e faça uma busca: o aplicativo deve
exibir uma mensagem amigável de falha de conexão e o botão "Tentar novamente". Ao restaurar a
rede e tocar em "Tentar novamente", a busca é refeita.

### Navegação e responsividade

- As abas usam ícones e rótulos coerentes ("Pokémon Aleatório" com dado e "Outro Pokémon" com
  setas de embaralhamento).
- Redimensione a janela do navegador (ou use o modo dispositivo do navegador): o conteúdo é
  centralizado e limitado em telas grandes, mantendo boa leitura no celular.

---

## Testes automatizados

Os testes ficam junto do código, em arquivos `*.spec.ts`, e são executados com Vitest:

```bash
npx ng test --watch=false
```

Cobertura atual dos arquivos de teste:

| Arquivo | O que verifica |
|---------|----------------|
| `src/app/services/pokemon.service.spec.ts` | Sorteio de ID entre 1 e 100 (inclusive), endpoint utilizado, conversão de peso, imagem do sprite, busca por nome e por ID, validação do termo e tradução das falhas da API em mensagens amigáveis. |
| `src/app/pages/pokemon-aleatorio/pokemon-aleatorio.page.spec.ts` | Criação da tela, textos exatos dos botões, estado inicial, carregamento, resultado exibido, peso em kg, erro + "Tentar novamente", busca manual e validação. |
| `src/app/pages/outro-pokemon/outro-pokemon.page.spec.ts` | Mesmas verificações para a segunda tela, incluindo o botão "Buscar Outro Pokémon". |
| `src/app/pages/telas-independentes.spec.ts` | Independência de estado entre as duas telas e preservação do resultado ao desativar/reativar a aba. |
| `src/app/shared/pokemon-card/pokemon-card.component.spec.ts` | Renderização do nome, ID, peso em kg e imagem com texto alternativo. |
| `src/app/pages/tabs/tabs.page.spec.ts` | Existência das duas abas, rótulos, ícones e rotas. |
| `src/app/app.component.spec.ts` | Criação do componente raiz. |

As requisições HTTP são simuladas com `HttpTestingController` (`@angular/common/http/testing`),
de modo que a suíte não depende de rede.

---

## Observações técnicas

- **Detecção de mudanças zoneless:** o projeto não carrega `zone.js` (Angular 22), portanto o
  estado das telas é mantido em `signals`. A alteração de um signal marca a view como suja e
  agenda a re-renderização automaticamente — inclusive quando a resposta da API chega de forma
  assíncrona.
- **Preservação de dados entre abas:** o `ion-router-outlet` do Ionic mantém as views das abas
  ativas, de modo que cada tela conserva o seu Pokémon ao ser alternada.
- **Cancelamento de requisições:** cada tela assina e cancela as requisições em andamento no
  `ngOnDestroy`, evitando respostas obsoletas.
- **Imagens:** nenhuma imagem de Pokémon é "fixada" no código; todas vêm de
  `sprites.front_default` devolvido pela PokéAPI.
- **Sem credenciais:** o aplicativo não utiliza chaves de API, tokens ou arquivos de ambiente
  com dados sensíveis.
