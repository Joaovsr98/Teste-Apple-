# VN Motion Engine 0.2.0
Primeiro núcleo independente da VN Bueno Digital. Three.js/WebGL, GSAP/ScrollTrigger e Lenis, empacotados por Vite. Cenas procedurais originais; nenhum ativo de terceiros incorporado.
 
## Executar
Node 22: npm install, npm run dev. npm run check executa auditoria de segurança, testes de matemática/configuração e build. O playground exporta um JSON de configuração, ainda não exporta código de componente.
 
## API
MotionEngine(canvas, options); configure(patch); progress entre 0 e 1; paused; visible; render(deltaSeconds); dispose(). O consumidor gerencia o loop. Cenas em src/scenes.js; matemática pura em src/math.mjs.
 
## Escopo
Órbita, partículas, terreno, aurora GLSL, prisma GLTF e foto local com parallax. Controles de velocidade, intensidade, cor e DPR. Cenas 3D são experimentais; inclui um modelo GLTF original, shader de vértices/fragmentos e importação local de foto; não há áudio, reflexos realistas nem editor de shaders ainda. Sem login, banco ou APIs externas. Preview separado; main preservada. Pendências: lockfile, tipagem TypeScript, teste visual Safari real, medições FPS/memória e teste de integração WebGL.

Fotos importadas não são enviadas à rede e não entram no JSON exportado. O fundo padrão do efeito foto é uma ilustração procedural.
