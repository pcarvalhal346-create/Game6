# UNSUNG

Terror e sobrevivência em primeira pessoa, em português, feito em Three.js para telemóvel na horizontal.

Domingo, 15 de Novembro de 1998, meia-noite e vinte. O QuimZé, bombeiro voluntário, está de folga quando a irmã lhe liga da ambulância. A Isaura fez o turno dele, foi chamada à Quinta da Surdina, e a chamada cai a meio. Na véspera, os Laboratórios Orfeu tinham oferecido um rastreio auditivo gratuito à vila de Valdrava. O vírus deles come a vista e deixa o ouvido: os infectados não te vêem, ouvem-te. E há um que repete vozes.

A história toda, com cronologia e os três fins, está em `HISTORIA.md`. Tem revelações.

## Jogar

É uma página estática, sem compilação nem dependências para instalar. Serve a pasta por HTTP e abre `index.html`:

```
python3 -m http.server 8000
```

Os módulos JavaScript não carregam a partir de `file://`. No GitHub Pages funciona tal como está.

### Instalar no iPhone

Precisa de um endereço próprio com HTTPS, por exemplo o GitHub Pages deste repositório.

1. Abre o endereço no Safari e toca em Partilhar, o quadrado com a seta para cima.
2. Escolhe «Adicionar ao ecrã principal».
3. Abre o jogo pelo ícone. Fica em ecrã inteiro.
4. Deixa-o no menu com Wi‑Fi até acabar de guardar tudo (cerca de 44 MB). A partir daí joga-se sem internet.

As gravações feitas no Safari não passam para o ícone. Quando há versão nova, o jogo descarrega só o que mudou. Se ainda ninguém mexeu, troca logo; a meio de uma partida, espera pelo menu.

| | Telemóvel | Teclado e rato |
|---|---|---|
| Andar | lado esquerdo do ecrã | WASD |
| Correr | empurrar até ao limite | Shift |
| Olhar | lado direito do ecrã | rato |
| Disparar / apontar | botão grande / mira | botão esquerdo / direito |
| Interagir | botão que aparece ao pé do objecto | E ou Espaço |
| Recarregar, trocar, faca | botões | R, Q ou a roda do rato, V |
| Agachar | botão | C |
| Lanterna, detector, curar | botões no topo | F, G, H |
| Mala, mapa, pausa | botões no topo | Tab, M, P ou Esc |
| Acender o caminho | tocar na seta do objectivo | T |

No PC os botões de toque desaparecem assim que se usa o rato ou o teclado. Nos menus, as setas e Enter escolhem e Esc volta atrás. Em Opções há ecrã inteiro e gráficos Alto e Ultra. No PC o jogo mede a placa no menu e escolhe a qualidade sozinho; quem a escolher em Opções fica com a que escolheu.

Com comando: manípulo esquerdo anda e, carregado, corre; gatilhos apontam e disparam; A usa, B agacha, X recarrega, Y troca de arma; LB faca, RB detector; cruz para lanterna, mapa, curar e caminho; View abre a mala e Menu faz pausa.

## O que tem

- Duas campanhas na mesma noite. A do QuimZé tem nove capítulos: quartel, vila, igreja, rádio, a casa do pai, mansão, laboratórios, canil e uma escolha com dois finais. A da Isaura tem uma pistola quase vazia, portas que se ouvem antes de abrir, uma febre a contar e um final só dela.
- A quinta e a mansão completas, desenhadas a partir das plantas: estrada, pátio, estábulo, casa do caseiro, jardins, estufa, dois pisos da casa, cave, canil e túnel. De dia, de noite e ao amanhecer.
- A vila de Valdrava, de noite: quartel dos bombeiros, rua, largo, café com a rádio local, escola primária, igreja com torre sineira, cemitério e a casa da família.
- Quarenta e quatro cenas cinematográficas, algumas pelas câmaras de vigilância.
- Criaturas 3D com esqueleto de 56 ossos, animação com cinemática inversa e queda por física. Caçam pelo som.
- O Snape Dog, que não morre, o Sineiro, que só acorda com tiros, a Chamadora, que chama os outros com vozes de quem conheces, e o Farrusco, um chefe em três fases que só o som abre.
- Enigmas: rodas, caixa de música, cofre, circuito eléctrico, válvulas, fechadura sonora, gaveta da escola e quadro da torre. As respostas estão no mundo e nos documentos.
- Vozes em português para todas as falas das duas campanhas, geradas por um modelo de voz aberto. A boca mexe com a voz; o volume muda-se nas opções.
- Mercenários: três arenas contra o relógio, com o QuimZé ou a Isaura, pontuação, séries e recordes.
- Extras que se abrem ao acabar: cinco fatos para cada irmão (o quinto é um pijama, e ganha-se a morrer dez vezes), que se vêem nas mãos, no retrato e nas cenas; pistola e caçadeira sem fim; e uma galeria em 3D com os onze monstros que já encontraste.
- Comando Bluetooth (Xbox, PlayStation ou outro) para jogar e para os menus, com vibração. Liga-se nas definições do telemóvel e carrega-se num botão.
- Tudo o que se apanha brilha e, ao perto, mostra um sinal com o que é. Nas opções escolhe-se brilho e sinal, só brilho ou nenhum.
- Humor seco nos momentos calmos: portas, mala, papéis da vila, ecrã de morte e algumas conversas. Nunca durante um susto. Desliga-se nas opções.
- Peças para as armas, escondidas pelo caminho: mira de ponto vermelho, carregador de doze, coronha de arame, silenciador, cartucheira e estranguladores. Montam-se na mala e vêem-se na arma.
- Mala metálica em grelha com rotação, combinação e exame em 3D, retrato com cardiograma, arcas, documentos e mapa.
- Ajuda de caminho: o próximo passo sempre à vista, com seta e metros; o caminho acende-se no chão a pedido ou quando se anda perdido, e aparece no mapa. Escolhe-se em Opções.
- Gravação em fita, em três ranhuras, mais uma automática.
- Quatro níveis de gráficos, resolução dinâmica, sensibilidade, volume e três dificuldades.

As gravações ficam no navegador (`localStorage`), só nesse dispositivo.

## Código

```
src/main.js            ciclo do jogo, zonas, gravação, combate, eventos
src/gfx/               texturas, materiais, luz pré-calculada, pós-processamento, céu e chuva
src/models/            criaturas, física dos corpos, mãos, armas, mobília, espantalho
src/world/             quartel, vila, casa, quinta, mansão, cave, menu, colisões, navegação e visibilidade
src/game/              jogador, inimigos, enigmas, história, cenas, inventário, interface, som, controlos
assets/                texturas, modelos e título; origem e licenças em assets/CREDITOS.md
vendor/                three.js r180 (licença MIT)
sw.js                  jogo sem internet: lista de ficheiros e respectivas marcas
ferramentas/           offline.mjs, que escreve essa lista
```

Depois de mexer em qualquer ficheiro do jogo é preciso correr `node ferramentas/offline.mjs`. Sem isso, quem tem o jogo instalado fica com a versão anterior.

A luz indirecta de cada sala é calculada na placa gráfica quando a zona carrega. Em tempo real correm a lanterna, os clarões, as velas e o sol, com sombras.

A imagem final junta quatro efeitos:

- Sombras suaves: nítidas junto ao objecto e cada vez mais esbatidas à distância.
- Partículas iluminadas pela cena: pó, neblina, folhas, cinza, pingos, fumo, faíscas, sangue, vidro e vapor.
- Desfoque de movimento da câmara, da arma e dos monstros. Regula-se em Opções (Desligado, Suave, Cinema).
- Cor de cinema própria de cada zona. Em Opções há também Natural, Fria e Noir.

Para forçar um nível de gráficos ao abrir: `index.html?q=baixo`, `medio`, `alto` ou `ultra`.
