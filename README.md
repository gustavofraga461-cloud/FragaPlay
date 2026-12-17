# FRAGAPLAY DELUXE — Android

Projeto refeito com interface landscape, controles táteis separados e jogo 2D Canvas.

## O que mudou nesta versão
- Interface de jogo redesenhada com identidade FRAGAPLAY.
- Área de jogo responsiva em 16:9, ocupando a tela.
- App Android força orientação horizontal e modo imersivo.
- Controles corrigidos: esquerda + direita agrupados no canto inferior esquerdo; botão de pulo com seta para cima isolado no canto inferior direito.
- Personagem animado, cenário em camadas, partículas e efeitos sonoros.
- 10 fases com layouts e armadilhas diferentes.
- Checkpoints, progresso salvo localmente, seleção de fases, pausa e tela de vitória.
- Jogo empacotado nos assets do APK; não precisa de internet durante o jogo.

## Publicar pelo Termux
Extraia o ZIP. Copie o conteúdo da pasta `FragaPlay-Deluxe` para a pasta do repositório local existente, substituindo os arquivos antigos. Em seguida:
```bash
git add -A
git commit -m "FRAGAPLAY Deluxe - redesign e melhorias de gameplay"
git push origin main
```

## Baixar o APK
1. Abra GitHub > Actions no repositório.
2. Aguarde `Build FragaPlay Android APK` ficar verde.
3. Abra a execução concluída.
4. Em Artifacts, baixe `FragaPlay-Android-APK`.
5. Extraia o ZIP e instale `app-debug.apk`.

## Importante para venda
Este workflow gera um APK debug para teste e distribuição controlada. Antes de vender publicamente ou publicar na Play Store, configure uma chave de assinatura própria e gere um APK/AAB release assinado. O código e o projeto-base são seus para evoluir; teste em diferentes aparelhos Android antes de comercializar.
