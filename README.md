# UNSUNG

Terror e sobrevivência em primeira pessoa, em português, feito em Three.js para telemóvel na horizontal.

Novembro de 1998, Quinta da Surdina. O QuimZé, afinador de pianos, procura a irmã, Inês, uma paramédica que atendeu ali uma chamada falsa. A mansão de 1887 assenta numa nascente que não faz eco, e o que vive na água usa as pessoas como ouvidos. Elas não vêem bem. Ouvem.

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

- A quinta e a mansão completas, desenhadas a partir das plantas: estrada, pátio, estábulo, casa do caseiro, jardins, estufa, dois pisos da casa, cave, canil e túnel. De dia, de noite e ao amanhecer.
- Nove cenas cinematográficas e dois finais.
- Criaturas 3D com esqueleto de 56 ossos, animação com cinemática inversa e queda por física. Caçam pelo som.
- O Osvaldo, que não morre e faz a ronda, e o Barão, um chefe em três fases que só o som abre.
- Enigmas: rodas, caixa de música, cofre, circuito eléctrico, válvulas e fechadura sonora. As respostas estão no mundo e nos documentos.
- Mala metálica em grelha com rotação, combinação e exame em 3D, retrato com cardiograma, arcas, documentos e mapa.
- Gravação em fita, em três ranhuras, mais uma automática.
- Quatro níveis de gráficos, resolução dinâmica, sensibilidade, volume e três dificuldades.

As gravações ficam no navegador (`localStorage`), só nesse dispositivo.

## Código

```
src/main.js            ciclo do jogo, zonas, gravação, combate, eventos
src/gfx/               texturas, materiais, luz pré-calculada, pós-processamento, céu e chuva
src/models/            criaturas, física dos corpos, mãos, armas, mobília, espantalho
src/world/             quinta, mansão, cave, menu, colisões, navegação e visibilidade
src/game/              jogador, inimigos, enigmas, história, cenas, inventário, interface, som, controlos
assets/                texturas, modelos e título; origem e licenças em assets/CREDITOS.md
vendor/                three.js r180 (licença MIT)
```

A luz indirecta de cada sala é calculada na placa gráfica quando a zona carrega. Em tempo real correm a lanterna, os clarões, as velas e o sol, com sombras.

Para forçar um nível de gráficos ao abrir: `index.html?q=baixo`, `medio`, `alto` ou `ultra`.
