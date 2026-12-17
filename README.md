# FragaPlay — Aplicativo Android

Este repositório gera um **APK Android instalável**, não uma publicação GitHub Pages.

## Como gerar o APK
1. Envie estes arquivos para a branch `main` do repositório.
2. Abra a aba **Actions** no GitHub.
3. Entre em **Build FragaPlay Android APK**.
4. Aguarde o workflow terminar com sucesso.
5. Na execução concluída, baixe o artefato `FragaPlay-Android-APK`.
6. Extraia o ZIP do artefato e instale `app-debug.apk` no Android.

Se o Android bloquear a instalação, autorize a instalação de apps dessa origem nas configurações do aparelho.

## Características
- Aplicativo Android nativo como contêiner WebView local.
- Jogo incluído dentro do APK; não precisa de internet para jogar.
- Orientação horizontal forçada.
- Tela cheia imersiva.
- Mantém a tela ligada durante o jogo.
- Controles por toque e teclado.

## Identificação
- Nome: FragaPlay
- Application ID: `com.fragaplay.game`
- Versão: 1.0
- APK gerado: `app/build/outputs/apk/debug/app-debug.apk`

O APK de debug é adequado para testes e instalação direta. Para publicar na Play Store, será necessário configurar assinatura de release.
