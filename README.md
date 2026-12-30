# UNSUNG

Terror e sobrevivência em primeira pessoa, em português, feito em Three.js para telemóvel na horizontal.

Novembro de 1998. Sábado à noite, os Laboratórios Orfeu convidaram a vila de Valdrava para um rastreio auditivo gratuito na Quinta da Surdina. Subiram 212 pessoas. Nenhuma desceu. O QuimZé, bombeiro voluntário, era o motorista de serviço nessa noite, mas quem fez o turno foi a irmã, a Inês. Três dias depois, vai buscá-la. O vírus Eco come a vista e deixa o ouvido: eles não te vêem, ouvem-te.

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

- Duas campanhas. A do QuimZé, três noites depois, com armas. A da Inês, na própria noite, com uma pistola quase vazia, portas que se ouvem antes de abrir e uma febre a contar. Cada uma tem as suas gravações e o seu final.
- A quinta e a mansão completas, desenhadas a partir das plantas: estrada, pátio, estábulo, casa do caseiro, jardins, estufa, dois pisos da casa, cave, canil e túnel. De dia, de noite e ao amanhecer.
- A vila de Valdrava, no último capítulo: rua, largo, café com a rádio local, escola primária, igreja com torre sineira, cemitério e quintais, numa manhã de nevoeiro.
- Vinte e três cenas cinematográficas, algumas pelas câmaras de vigilância.
- Criaturas 3D com esqueleto de 56 ossos, animação com cinemática inversa e queda por física. Caçam pelo som.
- A Ronda, que não morre e passa às onze, e o Barão, um chefe em três fases que só o som abre.
- Enigmas: rodas, caixa de música, cofre, circuito eléctrico, válvulas, fechadura sonora, gaveta da escola e quadro da torre. As respostas estão no mundo e nos documentos.
- Vozes em português para todas as falas das duas campanhas, geradas por um modelo de voz aberto. A boca mexe com a voz; o volume muda-se nas opções.
- Mercenários: três arenas contra o relógio, com o QuimZé ou a Inês, pontuação, séries e recordes.
- Tudo o que se apanha brilha e, ao perto, mostra um sinal com o que é. Nas opções escolhe-se brilho e sinal, só brilho ou nenhum.
- Peças para as armas, escondidas pelo caminho: mira de ponto vermelho, carregador de doze, coronha de arame, silenciador, cartucheira e estranguladores. Montam-se na mala e vêem-se na arma.
- Mala metálica em grelha com rotação, combinação e exame em 3D, retrato com cardiograma, arcas, documentos e mapa.
- Gravação em fita, em três ranhuras, mais uma automática.
- Quatro níveis de gráficos, resolução dinâmica, sensibilidade, volume e três dificuldades.

As gravações ficam no navegador (`localStorage`), só nesse dispositivo.

## Código

```
src/main.js            ciclo do jogo, zonas, gravação, combate, eventos
src/gfx/               texturas, materiais, luz pré-calculada, pós-processamento, céu e chuva
src/models/            criaturas, física dos corpos, mãos, armas, mobília, espantalho
src/world/             quinta, mansão, cave, vila, menu, colisões, navegação e visibilidade
src/game/              jogador, inimigos, enigmas, história, cenas, inventário, interface, som, controlos
assets/                texturas, modelos e título; origem e licenças em assets/CREDITOS.md
vendor/                three.js r180 (licença MIT)
```

A luz indirecta de cada sala é calculada na placa gráfica quando a zona carrega. Em tempo real correm a lanterna, os clarões, as velas e o sol, com sombras.

A imagem final junta quatro efeitos:

- Sombras suaves: nítidas junto ao objecto e cada vez mais esbatidas à distância.
- Partículas iluminadas pela cena: pó, neblina, folhas, cinza, pingos, fumo, faíscas, sangue, vidro e vapor.
- Desfoque de movimento da câmara, da arma e dos monstros. Regula-se em Opções (Desligado, Suave, Cinema).
- Cor de cinema própria de cada zona. Em Opções há também Natural, Fria e Noir.

Para forçar um nível de gráficos ao abrir: `index.html?q=baixo`, `medio`, `alto` ou `ultra`.
