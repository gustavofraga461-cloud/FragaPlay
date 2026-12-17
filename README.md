# FragaPlay

Jogo de plataforma 2D em HTML5 Canvas, sem dependências e pronto para GitHub Pages.

## Rodar localmente
Abra `index.html` no navegador ou sirva a pasta com qualquer servidor estático.

## Publicar com GitHub Actions pelo Termux
1. Crie um repositório vazio no GitHub chamado `FragaPlay`.
2. No Termux, entre na pasta extraída do ZIP:
   ```sh
   pkg update && pkg install git
   cd FragaPlay
   git init
   git add .
   git commit -m "Primeira versão do FragaPlay"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/FragaPlay.git
   git push -u origin main
   ```
3. No GitHub, abra **Settings > Pages** e em **Build and deployment** selecione **GitHub Actions**.
4. O workflow `.github/workflows/deploy.yml` publica o jogo automaticamente a cada push na branch `main`.
5. O endereço será `https://SEU_USUARIO.github.io/FragaPlay/`.

## Controles
- Celular: use os botões na tela (horizontal).
- PC: setas ou A/D para mover; Espaço, W ou seta para cima para pular.
- Botão II pausa o jogo.

O projeto é estático: não precisa de Node, servidor, API ou banco de dados.
