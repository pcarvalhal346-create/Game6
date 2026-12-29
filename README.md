# SURDINA

Jogo de terror e sobrevivência em primeira pessoa, feito em Three.js para telemóvel na horizontal.
Tudo é gerado por código: geometria, texturas, personagens, luz, som e música. Não há um único ficheiro de imagem, modelo ou áudio.

Tomás recebe uma carta da irmã, Inês, a pedir-lhe que não venha. Vem na mesma. Da colina de um moinho desce às galerias de Valdrava, atravessa a cidade em tempestade, a esquadra e o hospital, e chega ao laboratório onde alguém ensinou um som a mexer-se dentro das pessoas. Elas não vêem bem. Ouvem.

## Jogar

É uma página estática, sem compilação nem dependências para instalar. Serve a pasta por HTTP e abre `index.html`:

```
python3 -m http.server 8000
```

Os módulos JavaScript não carregam a partir de `file://`. No GitHub Pages funciona tal como está.

| | Telemóvel | Teclado e rato |
|---|---|---|
| Andar | lado esquerdo do ecrã | WASD |
| Correr | empurrar até ao limite | Shift |
| Olhar | lado direito do ecrã | rato |
| Disparar / apontar | botão grande / mira | botão esquerdo / direito |
| Interagir | botão que aparece ao pé do objecto | E |
| Recarregar, trocar, faca | botões | R, Q, V |
| Agachar | botão | C |
| Lanterna, detector, curar | botões no topo | F, G, H |
| Mala, mapa | botões no topo | Tab, M |

## O que tem

- Seis zonas ligadas: colina do moinho, bunker e galerias, praça e esquadra, hospital, laboratório e um final ao amanhecer, com dois desfechos.
- Enigmas: símbolos, fechaduras de combinação, circuito eléctrico, válvulas, arquivo, consola de tom. As respostas estão no mundo e nos documentos.
- Mala em grelha com rotação, combinação e exame de objectos em 3D, arcas, documentos e mapa que se preenche.
- Inimigos que caçam pelo som, uma perseguidora que não fica morta e um boss em três fases.
- Gravação em fita, em três ranhuras, mais uma automática.
- Quatro níveis de gráficos, resolução dinâmica, sensibilidade, volume e dificuldade.

As gravações ficam no navegador (`localStorage`), só nesse dispositivo.

## Código

```
src/main.js            ciclo do jogo, zonas, gravação, combate, eventos
src/gfx/               texturas, materiais, luz pré-calculada, pós-processamento, céu e chuva
src/models/            personagens, armas e adereços
src/world/             zonas, colisões, navegação e visibilidade por portais
src/game/              jogador, inimigos, enigmas, história, inventário, interface, som, controlos
vendor/                three.js r180 (licença MIT)
```

A luz indirecta de cada sala é calculada na placa gráfica quando a zona carrega. Em tempo real só correm a lanterna, os clarões e o sol, com sombras.

Para forçar um nível de gráficos ao abrir: `index.html?q=baixo`, `medio`, `alto` ou `ultra`.
