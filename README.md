# VN Motion

Biblioteca de movimento da **VN Bueno Digital**: efeitos cinematográficos, fotográficos, 3D e de interface prontos para reutilizar nos sites dos clientes. Versão **1.3.0**.

Cada efeito respeita `prefers-reduced-motion`, pausa fora da tela, tem fallback estático e limpa os recursos ao desmontar. O catálogo é legível por pessoas e por agentes de IA.

- **Catálogo completo:** [`public/catalog.json`](public/catalog.json) (20 efeitos, com parâmetros, tags e status)
- **Regras para agentes:** [`AGENTS.md`](AGENTS.md)
- **Integração passo a passo:** [`docs/INTEGRATION.md`](docs/INTEGRATION.md)
- **Histórico de versões:** [`CHANGELOG.md`](CHANGELOG.md)

## Efeitos

### Cinema (WebGL nativo, sem dependências)

| ID | Efeito | O que faz | Tecnologia |
|---|---|---|---|
| `motion-kart-chase` | Kart Chase | Três karts em circuito, câmera traseira/aérea/frontal | Native WebGL |
| `motion-truck-logistics` | Truck Logistics | Carreta em estrada montanhosa com câmera cinematográfica | Native WebGL |
| `motion-globe-route` | Globe Routes | Globo esquemático com conexões entre pontos sul-americanos | Native WebGL |

### Fotografia (fotos reais com movimento)

| ID | Efeito | O que faz | Tecnologia |
|---|---|---|---|
| `motion-photo-sequence` | Travessia fotográfica | Sequência fotográfica com zoom e pan contínuos, transições em loop, reprodução automática independente da rolagem. Não representa movimento físico independente dos veículos. | CSS transforms / native scroll |
| `motion-photo-atmosphere` | Atmosfera fotográfica | Neve em camadas com vento, neblina no vale ou poeira ao sol sobre uma foto real | WebGL / GLSL |
| `motion-cinematic-dissolve` | Cinematic Dissolve | Duas fotografias se fundem por uma máscara gradual com ruído de baixa frequência, leve deslocamento e mistura em luz linear. Câmera contínua nas duas texturas. Não simula movimento físico. | WebGL / GLSL |

### 3D (Three.js)

| ID | Efeito | O que faz | Tecnologia |
|---|---|---|---|
| `motion-orbit` | Órbita metálica | Anéis, objeto metálico e câmera orbital | Three.js / WebGL |
| `motion-particles` | Nebulosa | 2800 pontos e rotação tridimensional | Three.js / WebGL |
| `motion-terrain` | Terreno holográfico | Malha ondulada em tempo real | Three.js / WebGL |
| `motion-shader` | Aurora líquida | Ondas deformadas na GPU | Three.js / WebGL |
| `motion-model` | Prisma GLTF | Modelo original em rotação | Three.js / WebGL |
| `motion-photo` | Foto e vídeo cinematográficos | Zoom, pulsação, profundidade e revelação; enquadramento | Three.js / WebGL |

### Interface (CSS, SVG e Canvas, sem dependências)

| ID | Efeito | O que faz | Tecnologia |
|---|---|---|---|
| `motion-ui-wave` | Onda paramétrica | Linhas ondulantes | SVG |
| `motion-ui-field` | Campo interativo | Pontos reagem ao ponteiro | Canvas 2D |
| `motion-ui-draw` | Desenho progressivo | Traçado de SVG | SVG |
| `motion-ui-morph` | Transformação geométrica | Círculo em polígono | SVG |
| `motion-ui-glass` | Vidro em profundidade | Cartão inclina com ponteiro | CSS |
| `motion-ui-snap` | Galeria com encaixe | Carrossel horizontal | CSS |
| `motion-ui-type` | Tipografia cinética | Texto em movimento | CSS |
| `motion-ui-button` | Botão magnético | Botão acompanha ponteiro | CSS |

Todos os rótulos de desempenho são estimativas, não medições em aparelho.

## Usar em um site

**Opção 1: instalar como dependência fixada em uma versão (recomendado).** Uma correção na biblioteca chega a todos os sites quando a versão é atualizada.

```bash
npm i github:Joaovsr98/vn-motion#v1.3.0
```

```js
import {mountCinematic} from 'vn-motion/cinematic';
import {createDissolve} from 'vn-motion/dissolve';
import {mountAtmosphere} from 'vn-motion/atmosphere';
import {mountPhotoSequence, mountAutoplaySequence} from 'vn-motion/photo-sequence';
import {mountEffect} from 'vn-motion/ui';
import 'vn-motion/ui.css';
import {MotionEngine} from 'vn-motion/three'; // exige three@0.169.0
```

**Opção 2: copiar o módulo.** Copie o arquivo de `lib/` para o projeto e registre no topo a versão de origem (por exemplo, `// VN Motion 1.2.0, lib/dissolve.js`).

Os módulos de `lib/cinematic.js`, `lib/dissolve.js`, `lib/atmosphere.js`, `lib/photo-sequence.js` e `lib/ui.js` não têm dependências. Os efeitos 3D (`lib/three/`) usam Three.js 0.169.0 e o modelo em `public/models/`.

## Estrutura

```
lib/                 código da biblioteca (é o que os sites importam)
  cinematic.js       cenas em WebGL nativo: kart, truck, globe
  dissolve.js        transição entre duas fotos em GLSL
  atmosphere.js      neve, neblina e poeira sobre fotos reais
  photo-sequence.js  sequência fotográfica por rolagem ou automática
  ui.js, ui.css      oito efeitos de interface
  three/             motor Three.js: órbita, partículas, terreno, shader, GLTF, foto e vídeo
public/              catálogo, índice de animações e modelo 3D servidos pelo estúdio
src/                 estúdio de demonstração (não é importado pelos sites)
tests/               testes com node --test
docs/                integração e registro de experimentos
labs/design-lab-01/  protótipo de design system que deu origem ao projeto
```

## Desenvolver

Requer Node 22.

```bash
npm install
npm run dev     # estúdio local
npm run check   # auditoria, testes e build
```

## Regras

- Não copiar código, fontes, imagens ou vídeos de terceiros.
- Implementar em branch e validar em aparelho real antes de produção.
- Ao criar um efeito, atualizar o catálogo, o índice de animações e os testes. Registrar aprovação do dono só quando ela for explícita.
