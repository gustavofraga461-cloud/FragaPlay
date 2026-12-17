# FRAGAPLAY — Android Deluxe (atualização de controles e gameplay)

Projeto Android nativo com jogo 2D Canvas empacotado localmente em WebView. O app abre em paisagem e funciona offline.

## Correções desta atualização
- Viewport ajustado para preencher a tela horizontal do aparelho sem esticar a imagem; a área visível acompanha a proporção real do celular.
- Botão de pulo com buffer de entrada e tolerância de borda (coyote time), para o toque não se perder entre quadros.
- Pulo com impulso mais claro, altura variável ao segurar e partículas de decolagem.
- Personagem com pose/alongamento no ar e animação de aterrissagem.
- Morte com rotação, desaparecimento gradual, explosão de partículas, texto de impacto e tremor de câmera.
- Direção controlada por uma área deslizável: arraste o dedo da esquerda para a direita ou vice-versa sem soltar para inverter a direção.
- Movimento com aceleração gradual e mudança de direção também durante o pulo.
- Obstáculos móveis adicionais (serra e laser temporizado) em fases selecionadas.
- Mantidos os 10 níveis, checkpoints, progresso local, seleção de fases e pausa.

## Atualizar no Termux
Baixe e extraia este ZIP. Copie o conteúdo da pasta extraída para a pasta do repositório `FragaPlay` que já existe no Termux, substituindo os arquivos. Não apague a pasta `.git` do repositório. Depois execute:

```bash
cd ~/storage/downloads/FragaPlay
git add -A
git commit -m "FRAGAPLAY - corrigir tela, pulo e controles"
git push origin main
```

Se você extrair em outra pasta, entre primeiro na pasta que contém `settings.gradle` e `app/` e confirme que ela está dentro do repositório Git.

## Gerar o APK
O GitHub Actions compila automaticamente quando o push chega à branch `main`.
Abra a aba Actions do repositório, entre na execução `Build FragaPlay Android APK` e baixe o artefato `FragaPlay-Android-APK`.

## Nota de validação
O JavaScript foi verificado quanto à sintaxe. Ainda é necessário testar o APK em aparelho real, especialmente toque simultâneo, mudança de direção no ar e diferentes proporções de tela. O workflow atual gera APK debug; para venda pública, configure assinatura Release própria e faça testes de compatibilidade.

## V3 — correção prioritária do pulo
- O botão de pulo agora arma o salto diretamente no evento de toque.
- Incluído fallback touchstart/touchend para WebViews Android.
- Buffer de pulo ampliado e tolerância de contato com o chão para evitar falhas por subpixel.
- O pulo continua aceitando segurar para variar a altura.
