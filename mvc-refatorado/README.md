# Atividade 2 – Padrão Arquitetural MVC

> Técnicas de Programação II – Prof. Arley
> Refatoração da aplicação base [`tpI-2026-1-atv1`](https://github.com/arleysouza/tpI-2026-1-atv1) para o padrão **Model-View-Controller**.

API REST em **Node.js + TypeScript + Express** que manipula três estruturas lineares (**Pilha**, **Fila** e **Lista**) em memória. O foco da atividade não é adicionar funcionalidades, e sim **reorganizar arquitetonicamente** o código separando dados (Model), coordenação (Controller) e formatação da resposta (View).

---

## 1. O padrão MVC neste projeto

| Camada         | Pasta            | Responsabilidade                                                              |
| -------------- | ---------------- | ------------------------------------------------------------------------------ |
| **Model**      | `src/models`     | Estruturas de dados e regras de negócio (Pilha, Fila, Lista)                  |
| **Controller** | `src/controllers`| Recebe a requisição HTTP, aciona o Model e delega a resposta à View           |
| **View**       | `src/views`      | Formata e envia a resposta JSON com o status HTTP adequado                    |
| Rotas (apoio)  | `src/routes`     | Mapeamento de URLs e verbos HTTP para métodos do Controller                   |
| Bootstrap      | `src/server.ts`  | Inicializa o Express, registra middlewares e rotas                            |

Fluxo de uma requisição:

```
Cliente HTTP → Routes → Controller → Model
                            ↓
                          View → Cliente HTTP
```

O **Controller nunca chama `res.json(...)` diretamente** — toda saída passa pela View. Isso é o coração da refatoração.

---

## 2. Estrutura final do projeto

```
src/
├── controllers/
│   ├── ListController.ts
│   ├── QueueController.ts
│   ├── StackController.ts
│   └── StructureStatsController.ts
├── models/
│   ├── interfaces/
│   │   └── ILinearStructure.ts
│   ├── instances.ts
│   ├── LinearStructure.ts
│   ├── ListStructure.ts
│   ├── Queue.ts
│   └── Stack.ts
├── routes/
│   ├── index.ts
│   ├── listRoutes.ts
│   ├── queueRoutes.ts
│   ├── stackRoutes.ts
│   └── statsRoutes.ts
├── views/
│   ├── BaseView.ts
│   ├── ListView.ts
│   ├── NotFoundView.ts
│   ├── QueueView.ts
│   ├── StackView.ts
│   └── StatsView.ts
└── server.ts
```

---

## 3. O que mudou em relação ao código base

Na versão original, os controllers já existiam, **mas misturavam coordenação com formatação**:

```ts
// ANTES — StackController.ts (versão base)
public getAll(_req: Request, res: Response): void {
  res.json({
    estrutura: { id: stack.getId(), name: stack.name },
    tamanho: stack.getSize(),
    itens: stack.getItems(),
  });
}
```

Depois da refatoração, o Controller só toma decisões; a View é quem monta o JSON:

```ts
// DEPOIS — StackController.ts (versão MVC)
public getAll(_req: Request, res: Response): void {
  StackView.list(res, stack);
}
```

```ts
// View dedicada a formatar a resposta da Pilha
public static list(res: Response, stack: Stack<unknown>): void {
  BaseView.success(res, {
    estrutura: { id: stack.getId(), name: stack.name },
    tamanho: stack.getSize(),
    itens: stack.getItems(),
  });
}
```

A diferença essencial:

- **Antes:** o Controller conhecia status HTTP, chaves do JSON e mensagens de erro literais.
- **Depois:** o Controller apenas decide qual View invocar; o formato da resposta vive só em `src/views`.

---

## 4. Técnicas utilizadas (explicadas para a apresentação)

Esta seção é o roteiro de apresentação: cada item descreve **o que é**, **onde está no código** e **por que foi usado**.

### 4.1 Separação de responsabilidades (Separation of Concerns)

Cada arquivo tem uma única razão para mudar:
- Mudou a regra de negócio? Mexe em `src/models`.
- Mudou o formato da resposta? Mexe em `src/views`.
- Mudou o fluxo HTTP / validação? Mexe em `src/controllers`.
- Mudou a URL? Mexe em `src/routes`.

Esse é o ganho prático do MVC.

### 4.2 Programação Orientada a Objetos

O projeto reúne **todos os pilares de POO**:

| Recurso              | Onde aparece                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| **Interface**        | `ILinearStructure<T>` define o contrato comum das estruturas                                       |
| **Classe abstrata**  | `LinearStructure<T>` concentra estado e comportamento compartilhado, mas não pode ser instanciada  |
| **Herança**          | `Stack`, `Queue` e `ListStructure` estendem `LinearStructure`                                      |
| **Polimorfismo**     | Cada subclasse implementa `remove()` e `peek()` à sua maneira (LIFO, FIFO, indexado)               |
| **Encapsulamento**   | Modificadores `public`, `protected` e `private` controlam o acesso (`items` é `protected`, `id` é `private`, etc.) |
| **Membro `static`**  | `LinearStructure.createdStructures` conta quantas estruturas foram criadas no ciclo de vida da app |
| **Classe genérica**  | `LinearStructure<T>`, `Stack<T>`, `Queue<T>`, `ListStructure<T>` aceitam qualquer tipo `T`         |

`BaseView` e suas subclasses (`StackView`, `QueueView`, `ListView`, `StatsView`, `NotFoundView`) também aplicam **herança + métodos estáticos** para padronizar respostas.

### 4.3 API REST com Express

O servidor segue o estilo REST: cada estrutura é um recurso e o **verbo HTTP** indica a ação.

| Verbo  | URL                    | Operação                       |
| ------ | ---------------------- | ------------------------------ |
| POST   | `/api/pilha`           | Inserir item                   |
| GET    | `/api/pilha`           | Listar itens                   |
| GET    | `/api/pilha/topo`      | Consultar o topo               |
| DELETE | `/api/pilha`           | Remover o topo                 |
| DELETE | `/api/pilha/limpar`    | Limpar a estrutura             |

A mesma convenção vale para `/api/fila` e `/api/lista`. O `Router` do Express ([src/routes/index.ts](src/routes/index.ts)) faz o **agrupamento por recurso**.

### 4.4 Camada de View como objeto formatador

Decisão de design: em uma API REST a "View" é um **formatador de JSON**, não um template HTML. A camada `views/`:

- Recebe o objeto `Response` do Express e o objeto a serializar.
- Escolhe o **status HTTP** apropriado (201 para criação, 404 para vazio, 400 para entrada inválida).
- Mantém **as chaves do JSON em um único lugar**, evitando inconsistências entre rotas.

`BaseView` ([src/views/BaseView.ts](src/views/BaseView.ts)) define três primitivas reutilizáveis (`success`, `error`, `message`) e cada View específica usa essas primitivas para padronizar todas as respostas.

### 4.5 Validação no Controller (entrada) × delegação para View (saída)

O Controller é responsável por **decidir** se a requisição é válida; a View é responsável por **comunicar** o resultado.

```ts
public add(req: Request, res: Response): void {
  const { item } = req.body;
  if (item === undefined) {
    StackView.missingItem(res);   // decisão → View formata
    return;
  }
  stack.add(item);                // ação no Model
  StackView.added(res);           // sucesso → View formata
}
```

Esse padrão se repete em todos os controllers, com o mesmo "esqueleto": validar → acionar o Model → invocar a View.

### 4.6 Instâncias compartilhadas em memória (`instances.ts`)

Como a aplicação **não usa banco de dados**, os controllers compartilham uma instância única de cada estrutura, exportada de [src/models/instances.ts](src/models/instances.ts). Essa abordagem:

- É proposital pela atividade ("aplicação deve continuar operando em memória").
- Funciona como um *singleton de módulo* — o cache do Node garante que o mesmo objeto seja reaproveitado em todos os imports.
- Torna o teste das rotas direto, sem precisar gerenciar conexão / pool.

### 4.7 TypeScript estrito + Generics

`tsconfig.json` ativa `"strict": true`. O uso de **classes genéricas** (`Stack<unknown>`, `ListStructure<unknown>`) deixa o tipo do conteúdo aberto para a API, mas mantém os métodos tipados internamente. Isso traz segurança de tipos sem perder flexibilidade.

### 4.8 Ferramentas de desenvolvimento

- `ts-node-dev` recompila e reinicia o servidor a cada alteração (`npm run dev`).
- `tsc` gera os arquivos JavaScript em `dist/` para produção (`npm start`).
- `dotenv` carrega variáveis de ambiente a partir de `.env` (usado para definir `PORT`).

---

## 5. Como executar

```bash
# 1. instalar dependências
npm install

# 2. (opcional) definir porta em .env
echo "PORT=3001" > .env

# 3. modo desenvolvimento (hot reload)
npm run dev

# 4. produção (build + execução)
npm start
```

Sem `.env`, o servidor sobe em `http://localhost:3000`.

---

## 6. Endpoints e exemplos de uso

> Os exemplos abaixo assumem `PORT=3001`.

### Pilha (`/api/pilha`)

```bash
curl -X POST http://localhost:3001/api/pilha -H "Content-Type: application/json" -d '{"item":"Livro"}'
curl http://localhost:3001/api/pilha
curl http://localhost:3001/api/pilha/topo
curl -X DELETE http://localhost:3001/api/pilha
curl -X DELETE http://localhost:3001/api/pilha/limpar
```

### Fila (`/api/fila`)

```bash
curl -X POST http://localhost:3001/api/fila -H "Content-Type: application/json" -d '{"item":"Cliente 1"}'
curl http://localhost:3001/api/fila
curl http://localhost:3001/api/fila/frente
curl -X DELETE http://localhost:3001/api/fila
curl -X DELETE http://localhost:3001/api/fila/limpar
```

### Lista (`/api/lista`)

```bash
curl -X POST http://localhost:3001/api/lista -H "Content-Type: application/json" -d '{"item":"Tarefa A"}'
curl http://localhost:3001/api/lista
curl http://localhost:3001/api/lista/ultimo
curl http://localhost:3001/api/lista/0
curl -X DELETE http://localhost:3001/api/lista
curl -X DELETE http://localhost:3001/api/lista/0
curl -X DELETE http://localhost:3001/api/lista/limpar
```

### Estatísticas (`/api/estatisticas`)

```bash
curl http://localhost:3001/api/estatisticas
```

Exemplo de resposta:

```json
{
  "totalEstruturasCriadas": 3,
  "estruturas": [
    { "id": 1, "name": "Pilha Principal", "tamanho": 1, "tipo": "pilha" },
    { "id": 2, "name": "Fila Principal", "tamanho": 1, "tipo": "fila" },
    { "id": 3, "name": "Lista Principal", "tamanho": 2, "tipo": "lista" }
  ]
}
```

---

## 7. Diagrama do fluxo MVC

```mermaid
flowchart LR
    Cliente[Cliente HTTP] -->|requisição| Routes
    Routes --> Controller
    Controller -->|aciona| Model[(Model<br/>Pilha / Fila / Lista)]
    Model -->|dados| Controller
    Controller -->|delega| View[View<br/>formata JSON]
    View -->|resposta| Cliente
```

## 8. Diagrama de classes (refatorado)

```mermaid
classDiagram
    class ILinearStructure {
        <<interface>>
        +name
        +add(item)
        +remove()
        +peek()
        +getItems()
        +getSize()
        +clear()
        +getId()
    }
    class LinearStructure {
        <<abstract>>
        -createdStructures
        -id
        #items
        +name
        +add(item)
        +getItems()
        +getSize()
        +clear()
        +getId()
        +getCreatedStructures()
    }
    class Stack
    class Queue
    class ListStructure {
        +getAt(index)
        +removeAt(index)
    }

    class BaseView {
        +success(res, data, status)
        +error(res, msg, status)
        +message(res, msg, status)
    }
    class StackView
    class QueueView
    class ListView
    class StatsView
    class NotFoundView

    class StackController
    class QueueController
    class ListController
    class StructureStatsController

    ILinearStructure <|.. LinearStructure
    LinearStructure <|-- Stack
    LinearStructure <|-- Queue
    LinearStructure <|-- ListStructure

    BaseView <|-- StackView
    BaseView <|-- QueueView
    BaseView <|-- ListView
    BaseView <|-- StatsView
    BaseView <|-- NotFoundView

    StackController --> Stack : usa
    StackController --> StackView : delega
    QueueController --> Queue : usa
    QueueController --> QueueView : delega
    ListController --> ListStructure : usa
    ListController --> ListView : delega
    StructureStatsController --> LinearStructure : consulta static
    StructureStatsController --> StatsView : delega
```

---

## 9. Resumo para a apresentação

1. **Problema:** o código base tinha Models e Controllers, mas o Controller também formatava a resposta — quebrando o princípio "uma responsabilidade por classe".
2. **Solução:** introduzir a camada **View** (`src/views`) para concentrar a formatação JSON e os status HTTP.
3. **Benefícios práticos demonstrados:**
   - Para mudar uma mensagem de erro, basta editar a View — nenhum Controller é tocado.
   - Para mudar o formato de retorno (ex.: padronizar `{ data, error }`), basta atualizar `BaseView`.
   - Os Controllers ficaram **curtos, lineares e fáceis de ler**, expressando apenas o fluxo de decisão.
4. **POO + MVC andam juntos:** herança e generics organizam o Model; herança e métodos estáticos organizam as Views; classes coordenadoras formam os Controllers.
5. **A API continua idêntica** ao comportamento original — todos os endpoints, payloads e códigos HTTP foram preservados.
