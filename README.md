# VN Motion Engine 0.5.0
Núcleo experimental da VN Bueno Digital. Three.js, WebGL, GSAP/ScrollTrigger e Lenis. Node 22: npm install; npm run dev; npm run check (audit, testes, build).

Fases 1–5: pesquisa, motor modular, seis cenas (órbita, partículas, terreno, shader GLSL, GLTF original, foto/vídeo local), iluminação ambiental/reflexos PMREM, áudio sintetizado opt-in, controle de velocidade, intensidade, cor e qualidade; DPR adaptativo, limite de 30 FPS em mobile, suspensão offscreen, fallback e redução de movimento; painel FPS/DPR/draw calls; export JSON e ZIP com projeto Vite independente.

API: MotionEngine(canvas, options), configure, render(dt), progress, paused, visible, setPhoto, setVideo, diagnostics, dispose. Contratos TypeScript em engine.d.ts; implementação JS. O ZIP exportado inclui dependências declaradas, código, modelo e preset, não inclui mídia privada. Modelo e textura procedural originais. Nenhum upload de mídia. Áudio não inicia automaticamente.

Pendências: teste físico Safari/iPhone, profiling de GPU/memória, teste E2E do ZIP e integração em sites clientes. Não publicar em produção sem validar. Nenhum custo de infraestrutura novo.
