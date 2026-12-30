// Humor: as piadas todas do jogo, à parte do guião. Só entram com calma e desligam-se nas Opções.
export const HUMOR = { on: true, n: {} };

// fala séria -> o que se ouve de cada vez (à roda). 0 é a própria fala; o resto é [texto, segundos, quem] ou só o texto.
export const FALAS = {
  // quartel
  'Só chuva.': [[0, 'Ninguém atende, nem para dizer que não atende.']],
  'Mira técnica. Àquela hora ainda devia estar a dar o filme.': [[0, 'Mesmo assim, é o melhor programa da semana.']],
  'A chover assim, só de casaco. E preciso das chaves.': [['Sem casaco, com esta chuva? Há mortes mais bonitas do que uma constipação. E preciso das chaves.']],
  'Portas abertas. Televisões ligadas. E ninguém à janela.': [[0, 'Nesta rua, não haver ninguém à janela é caso para chamar os bombeiros. E o bombeiro sou eu.']],
  'O jipe do cabo Bonifácio. Portas abertas, luzes ligadas.': [[0, 'A mim multou-me por menos.']],
  'Dois homens da Orfeu puseram isto aqui ao fim da tarde. Nem sequer são polícia.': [[0, 'Duas tábuas e um letreiro. Nesta terra, chega para fechar uma ponte.']],
  'O cacifo dela. Um elástico, um livro de bolso e uma fotografia minha a cair do escadote.': [[0, 'Escreveu por trás: «Exercício de salvamento. Reprovado.»']],
  'Desculpa, Bonifácio. Fiz a tropa. As mãos ainda se lembram.': [[0, 'Lembram-se mais das batatas do que dos tiros.']],
  'Primeiro o registo. Depois logo acordo a vila.': [['Primeiro o registo. Aqui, até o fim do mundo tem de dar entrada no livro.']],
  'Isaura? São meia-noite e vinte.': [['Isaura? São meia-noite e vinte. Se é por causa do jantar, amanhã pago.']],
  // vila
  'Está à espera que lhe abram a porta de casa.': [[0, 'Vinte anos a abrir as cartas dos outros, e não consegue abrir a porta dela.']],
  'Velas acesas. Ninguém sentado.': [[0, 'Nem na missa do galo isto encheu assim.']],
  'Baixo, filho. Fala baixo.': [[0, 'E se vens para te confessares, a fila é lá fora.']],
  'Distingue os sons. Atirei-lhe um castiçal para longe e nem virou a cabeça.': [[0, 'E era o castiçal bom.']],
  'E deixa o Zé Badaladas em paz. Já não ouve nada. Só tiros.': [[0, 'A mim nunca me ouviu em quarenta anos. Agora, ao menos, tem desculpa.']],
  'O relógio. Estava parado porque não tinha corrente.': [[0, 'Três abaixo-assinados por causa disto. Era a ficha.']],
  'O carteiro. O homem do talho. Cada um à sua porta.': [[0, 'Nunca vi o carteiro tão perto de uma campainha. A mim deixava-me sempre o aviso.']],
  'Morto. Mas o auscultador ainda está quente.': [[0, 'Com as contas em atraso do café, admira-me é ter durado tanto.']],
  'Tudo morto. Falta o emissor, na torre.': [[0, 'No prato ficou um disco de acordeão, volume nove. Isto já ia mal antes de hoje.']],
  // casa da família
  'A Isaura caiu daqui e não chorou. Eu chorei por ela.': [[0, 'E ainda fiquei com o gelado dela, por causa do susto.']],
  'As nossas alturas, a lápis. A dela sempre atrás da minha.': [[0, 'Menos em Agosto de oitenta e um. Subiu para cima de um tijolo, a aldrabona.']],
  // quinta e mansão
  'O Gervásio devia andar por aqui. Dava-nos amêndoas às escondidas da mãe.': [[0, 'Desconfio que eram as da Páscoa do ano anterior.']],
  'Cozinharam para a vila inteira. Ninguém chegou a comer.': [[0, 'É sopa de nabo. Até nisso tiveram sorte.']],
  'O pátio está cheio. Conheço metade daquela gente.': [[0, 'À outra metade devo dinheiro.']],
  'Dormi o dia inteiro e está pior do que ontem.': [[0, 'Parece segunda-feira. E ainda é domingo.']],
  'Não me cabe na mala. Preciso de espaço.': [[0, 'Andar com isto dentro da mala também não é normal, eu sei.']],
  'Trancado. A chave não está por aqui.': [[0, 'Pois claro. Era pedir muito.']],
  'E ninguém me tocou.': [[0, 'Nem para me pôr uma manta.']],
  'Uma flor. Toda esta desgraça por causa de uma flor.': [[0, 'E logo eu, que matei um cacto à sede.']],
  'Muito bem, Joaquim. Treze anos, e eu nunca consegui abrir essa.': [[0, 'Mandei vir três serralheiros. Dois ainda cá estão.']],
  // cave
  'Lixívia, água parada e cão molhado.': [[0, 'Cheira ao balneário do quartel à segunda-feira.']],
  'Têm um protocolo para isto. Escreveram um protocolo.': [[0, 'Com índice e tudo.']],
  'Falta um fusível. O armazém fica do outro lado do corredor.': [[0, 'Falta sempre um. É a única regra que esta casa cumpre.']],
  // portas
  'Trancada.': [[0], ['O mundo a acabar, e alguém ainda se lembrou de fechar à chave.'], ['Trancada. Eu e esta porta já nos tratamos por tu.']],
  'Não abre.': [[0], ['Empurrei, puxei e pedi por favor. Não abre.']],
  'Trancada pelo outro lado.': [[0], ['Trancada pelo outro lado. E ninguém para eu lhe pedir contas.']],
  'Encravado. Talvez do outro lado, ou mais tarde.': [[0], ['Encravado. Tantos criados nesta casa, e nem uma lata de óleo.']],
  'Trancada. Há um corvo gravado na fechadura.': [[0], ['Um corvo. Nas casas normais escreve-se «despensa» e pronto.']],
  'Trancada. Há uma lua gravada na fechadura.': [[0], ['Uma lua. Quem fez estas chaves era pago ao feitio.']],
  'Porta eléctrica. Não há corrente na cave.': [[0], ['Uma porta a electricidade. Quando falta a luz, fica toda a gente do lado errado.']],
  'Uma fechadura que só abre com som. A consola fica ao lado.': [[0], ['Só abre com música. Uma maçaneta era fácil de mais.']],
  'Só abre com som. A consola a pilhas fica ao lado.': [[0], ['Só abre com música. Uma maçaneta era fácil de mais.']],
  // Isaura: menos e mais secas
  'Sessenta e um na Quinta da Surdina, Tibúrcio. Hoje sou eu, o meu irmão trocou o turno.': [[0, ['Outra vez? Esse rapaz já me deve três cafés.', 2.6, 'Tibúrcio (rádio):'], 'E a mim um jantar. Aponta aí no registo.']],
  'Três lençóis e nós direitos. Fiz isto em exame.': [[0, 'O boneco caiu. Mas o examinador era simpático.']],
  'Sopa para duzentas pessoas. Ninguém lhe tocou.': [[0, 'É de nabo. Compreende-se.']],
  'Lá ao fundo há um estore de ferro. Sem a manivela, não vale a pena.': [[0, 'Puxar aquilo à mão era coisa para o meu irmão. Ele é que gosta de se aleijar.']],
  'Estore blindado. Sobe à manivela.': [[0, 'Acabou-se-lhes o dinheiro a meio.']],
  'Traga-ma e eu passo-lhe a chave dos quartos por baixo da porta.': [[0, 'E faço-lhe as bainhas de graça para o resto da vida.']],
  // contra o relógio
  'Dois minutos. Vamos a isto.': [[0], ['Dois minutos. Já esperei mais por um café.']],
  'Dez seguidos. Venham mais.': [[0], ['Dez seguidos. Tirem senha, se fazem favor.']],
  'Acabou o tempo. Já chega.': [[0], ['Acabou o tempo. Os outros que voltem amanhã, às nove.']],
};
const TENSO = ['chase', 'attack', 'grab', 'hunt'];
export const calmo = g => !!g.S.merc || !g.enemies.some(e => TENSO.includes(e.state) && e.dist() < 14);
export function riso(t, s, who, cena) { // as linhas a dizer em vez desta, ou nada
  const L = HUMOR.on && FALAS[t]; if (!L) return null; const i = HUMOR.n[t] = (HUMOR.n[t] ?? -1) + 1; if (!cena && L.length < 2 && i % 4) return null; /* a mesma graça não se conta duas vezes seguidas */
  return L[i % L.length].map(q => q === 0 ? [t, s, who] : typeof q === 'string' ? [q, Math.max(2, 1 + q.length / 17), who] : [q[0], q[1], q[2] || who]);
}

// descrições da mala: dizem na mesma para que serve cada coisa
export const COISAS = {
  mun9: 'Balas para a pistola. Poucas e contadas, como tudo o que é do Estado.',
  cartuchos: 'Chumbo grosso para a caçadeira. O prazo acabou em 1971, mas eles não sabem ler.',
  ligadura: 'Gaze limpa. A única coisa limpa nesta vila. Cura um pouco e combina-se com antisséptico.',
  antisseptico: 'Arde tanto que a ferida desiste. Combinado com uma ligadura, torna-se muito mais eficaz.',
  penso: 'Uma ligadura com estudos. Recupera bastante saúde.',
  kit: 'Do material do quartel. Recupera toda a saúde. O impresso assina-se antes de morrer, nunca depois.',
  polvora_a: 'Rótulo amarelo: «não provar». Alguém provou. Duas doses fazem munições 9 mm; com pólvora grossa, cartuchos.',
  polvora_b: 'O rótulo com os avisos ardeu. Com pólvora fina faz cartuchos; duas doses fazem uma garrafa incendiária.',
  incendiaria: 'Gasolina, sabão e um trapo. A receita é da dona Pulquéria, que a usava nas silvas. O Eco não gosta de calor.',
  frasco: 'Vidro fino. Atira-se para longe e eles vão lá ver. Todas as vezes. Nunca aprendem.',
  silenciador: 'Rosca no cano da pistola. Eles caçam pelo ouvido, e os vizinhos agradecem.',
  mira: 'Monta-se na pistola. O ponto fica onde a bala vai parar. O resto da culpa é tua.',
  relogio: 'Ainda trabalha. Trinta segundos a mais, que é mais do que teve o dono.',
  carregador: 'Monta-se na pistola. Mais cinco balas e menos cinco desculpas.',
  coronha: 'Monta-se na pistola e encosta-se ao ombro. A arma quase não salta e dispara mais depressa. Parece um cabide. Já foi.',
  cartucheira: 'Aperta-se na coronha da caçadeira. Recarrega-se num instante, e fica bem com os sapatos.',
  estrangulador: 'Enroscam na boca da caçadeira. O chumbo vai mais junto e chega mais longe. O nome foi ideia de alguém que precisava de férias.',
  bolsa: 'Mais uma fila na mala. Cabem lá seis frascos e a dignidade, se for dobrada.',
  detector: 'Protótipo da Orfeu. Só mostra o que se mexe. Não serve para chefes de repartição.',
  chave_casa: 'Um palmo de ferro, com um V de Vilhena na argola. Abre a porta principal e pesa mais do que ela.',
  chave_corvo: 'Tem um corvo gravado. O mesmo desenho está em duas fechaduras da casa. Uma etiqueta ficava mais barata.',
  chave_armaria: 'Pequena e gasta. O armário está no estábulo, porque nesta casa as armas dormem com o cavalo.',
  alicate: 'Estava espetado na mesa da cozinha. Corta elos como se fossem linha. A cozinheira usava-o no frango.',
  fusivel: 'Sessenta amperes. O quadro do gerador tem um lugar vazio deste tamanho. Há sempre um lugar vazio.',
  lencois: 'Três lençóis de linho e nós de bombeira. Aguentam uma pessoa. Duas é contra o regulamento.',
  manivela: 'Encaixa no estore que fecha o túnel, do lado da mata. Gastaram milhões em ciência, e isto sobe à mão.',
  chave_torre: 'Ferro comprido, com uma fita roxa. Abre a porta por baixo do sino. O padre quer recibo.',
};

// papéis: umas linhas a mais nos que já existem, e folhas que só aparecem com o humor ligado
export const FOLHAS = {
  q_escala: ['deves-me um jantar, mano.</p>', '$&<p><i>E por baixo dessa:</i> quem troca turnos por jantares avisa a central. A central também janta. <i>T. M.</i></p>'],
  q_registo: ['<p>18:05.', '<p>17:10. D. Pulquéria, do correio. Participa que o vizinho está parado a olhar para ela. O vizinho participa que é ao contrário.</p><p>17:35. Gato em cima de uma árvore. Desceu sozinho quando viu chegar o Salgueiro com o escadote.</p>$&'],
  v_radio: ['<p class=as>Etelvina', '<p>O programa de domingo é de acordeão. Já sabemos. Não é preciso telefonar.</p>$&'],
  regra: ['<p><i>Por baixo, a lápis', '<p>5. Quem partir loiça desconta no ordenado. Quem se partir a si próprio também.</p>$&'],
  protocolo: [/$/, '<p>4. O índice deste protocolo está no anexo B. O anexo B está dentro do canil.</p>'],
  i_convite: ['Tragam os avós.', 'Aos primeiros vinte, oferta de um pente. $&'],
  i_saida: [/$/, '<p><i>Carimbo:</i> DEVOLVIDO. Falta a cópia azul.</p>'],
};
export const NOVAS = {
  v_fiado: ['Rol do fiado', `<p class=st>CAFÉ CENTRAL, NOVEMBRO</p><p>Padre Hilário: três bagaços. Diz que são para a tosse.</p><p>Zé Badaladas: catorze cafés. Diz que não ouviu a conta.</p><p>Cabo Bonifácio: duas sandes, «em serviço».</p><p>Dona Pulquéria: um selo. O selo era meu.</p><p>Salgueiro, o dos bombeiros: um galão e uma janela.</p><p><b>Não se fia a defuntos.</b> Quem voltar continua a dever.</p><p class=as>A gerência</p>`],
  q_fardas: ['Aviso da direcção', `<p class=st>BOMBEIROS VOLUNTÁRIOS DE VALDRAVA</p><p>1. Fardas rasgadas por dentada de cão, de gato ou de familiar não são reembolsadas.</p><p>2. O escadote grande está proibido ao bombeiro Salgueiro, J., até ordem em contrário.</p><p>3. <b>A sirene não serve para chamar para o almoço.</b> Da última vez veio a vila inteira.</p><p>4. Quem faltar por motivo de óbito entrega o atestado no prazo de três dias úteis.</p><p class=as>A Direcção</p>`],
  i_livro: ['Livro de reclamações', `<p class=st>INSTITUTO ORFEU, 1998</p><p>3 de Novembro. A sopa vem sempre fria.<br><i>Resposta: a sopa é um ensaio.</i></p><p>7 de Novembro. O doente do quarto 4 canta a noite toda.<br><i>Resposta: o quarto 4 está vago desde Agosto.</i></p><p>12 de Novembro. A água sabe a moeda.<br><i>Resposta: não se cobra a mais por isso.</i></p><p>13 de Novembro. Queria reclamar deste livro. As respostas aparecem de noite.<br><i>Resposta: obrigada pela preferência.</i></p>`],
};

// carregamento, morte e contra o relógio
export const CONSELHOS = [
  'Conselho: correr faz barulho. Morrer também, mas só uma vez.',
  'Conselho: se a porta tem um bicho desenhado, a chave também tem.',
  'Conselho: quem lê os papéis todos morre mais culto.',
  'Conselho: os mortos têm prioridade nas passadeiras.',
  'Conselho: em caso de dúvida, não foi o vento.',
  'Conselho: poupa balas. O quartel pede as cápsulas de volta.',
];
export const FINS = {
  quimze: ['Morreste. O quartel desconta-te o resto do turno.', 'Faltaste ao serviço por óbito. Traz atestado.', 'A Isaura ainda está à espera do jantar.', 'O escadote manda cumprimentos.'],
  ines: ['Morreste em serviço. O impresso é o amarelo.', 'O teu irmão vai ficar insuportável com isto.', 'Baixa médica recusada: faltava a assinatura da médica.'],
};
export const TITULOS = ['Estagiário do apocalipse', 'Terror dos reformados', 'Encarregado geral das almas', 'Bombeiro do mês (único candidato)'];
