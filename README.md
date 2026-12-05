# MMORPG — Dungeon
> Experiência 3D de exploração e combate executada diretamente no navegador.
>
> Projeto experimental desenvolvido com Three.js, TypeScript e Vite. A aplicação reúne uma masmorra procedural, criação de personagem, combate em tempo real, progressão, exploração, interface adaptável e publicação automatizada pelo GitHub Pages.
<p align="center">
<a href="https://joprozim.github.io/MMORPG/"><strong>JOGAR AGORA</strong></a> · <a href="https://github.com/joprozim/MMORPG/actions/workflows/pages.yml">Status da publicação</a> · <a href="https://github.com/joprozim/MMORPG/issues">Relatar um problema</a>
</p>
---
## 1. Visão geral
MMORPG — Dungeon é um protótipo de jogo de ação e aventura em terceira dimensão, executado diretamente no navegador. A experiência combina exploração de ambientes gerados proceduralmente, combate contra criaturas, coleta de recursos, evolução de personagem e descoberta de áreas especiais. O projeto tem como objetivo construir, de forma incremental, uma base de jogo 3D acessível pela web. A arquitetura separa responsabilidades entre motor gráfico, entrada do jogador, mundo, entidade controlável, sistemas de combate, progressão, exploração e interface. Apesar do nome do projeto, a versão atualmente publicada é uma experiência local para um jogador. Não há infraestrutura de partidas online, servidores de jogo, sincronização entre usuários, contas, autenticação ou persistência de personagens em nuvem. O termo MMORPG identifica a direção temática e a ambição de desenvolvimento, não uma funcionalidade multiplayer já disponível. A aplicação foi concebida para abrir sem instalação no computador ou celular. O navegador precisa oferecer suporte a WebGL e recursos modernos de JavaScript.
### 1.1 Objetivos do projeto
- Construir um ambiente tridimensional navegável.
- Gerar masmorras com salas, corredores e áreas de interesse.
- Oferecer classes jogáveis com atributos distintos.
- Implementar combate à distância e habilidades especiais.
- Criar inimigos com comportamentos diferentes.
- Desenvolver encontros com chefes e ataques identificáveis.
- Integrar progressão por experiência e níveis.
- Oferecer exploração com segredos, portais, comerciante e eventos.
- Adaptar os controles para mouse, teclado e toque.
- Permitir ajustes gráficos para diferentes capacidades de hardware.
- Manter o código organizado em sistemas especializados.
- Automatizar a compilação e a publicação pelo GitHub Actions.
### 1.2 Estado da versão
O repositório está em desenvolvimento contínuo. Os recursos descritos neste documento correspondem à implementação encontrada no código da branch principal no momento desta revisão. A existência de um recurso no código não significa que ele tenha sido validado em todos os navegadores, resoluções ou aparelhos. Testes de execução real, equilíbrio de dificuldade e compatibilidade devem continuar fazendo parte do processo de desenvolvimento.
### 1.3 Acesso à experiência
- **Versão publicada:** https://joprozim.github.io/MMORPG/
- **Repositório:** https://github.com/joprozim/MMORPG
- **Branch principal:** main
- **Pipeline:** GitHub Actions, com publicação no GitHub Pages.
A versão hospedada é gerada a partir do código-fonte da branch principal. Alterações locais só aparecem no site depois de serem enviadas ao GitHub e de a execução de publicação terminar com sucesso.
---
## 2. Recursos disponíveis
### 2.1 Mundo e exploração
- Masmorra tridimensional construída a partir de uma grade.
- Geração procedural de salas e corredores.
- Conexões alternativas entre partes do mapa.
- Área inicial e sala reservada ao encontro com o chefe.
- Passagem secreta que pode ser descoberta pelo jogador.
- Portão bloqueado associado à coleta de uma chave.
- Baú interativo com recompensa.
- Comerciante com opção de compra de poção.
- Portais que conectam alas da masmorra.
- Evento periódico de suprimentos.
- Minimapa com indicação da posição do jogador e de pontos relevantes.
A geração atual utiliza dimensões de 72 por 72 células e solicita 16 salas. A disposição é produzida durante a inicialização, portanto a configuração espacial pode variar entre partidas.
### 2.2 Personagem
O jogador pode configurar um personagem antes de entrar na masmorra. As opções disponíveis incluem nome, classe, variação de aparência da pele, cor da armadura, exibição dos atributos e árvore inicial de habilidades passivas. As classes disponíveis são Guerreiro, Arqueiro e Mago. Elas partem de combinações diferentes de força, defesa, inteligência, velocidade e dano. A seleção atual configura o personagem da sessão. Ela não representa um sistema de múltiplos personagens salvos em uma conta.
### 2.3 Combate
O combate combina ataques direcionados, projéteis, habilidades com recarga, inimigos de proximidade e ataques especiais. Os recursos presentes incluem disparo de projéteis, direcionamento da mira pelo mouse, mira por arrasto na interface de toque, pré-visualização da trajetória, colisão de projéteis com paredes, dano a inimigos, barras de vida, esquiva, bloqueio e efeitos visuais.
### 2.4 Inimigos e chefe
**Slimes:** inimigos comuns que podem perseguir o jogador, circular pelo ambiente e atacar quando estão próximos. **Morcegos:** criaturas aéreas que alternam aproximação, deslocamento lateral e movimentação errante. **Golens:** inimigos mais resistentes, com aproximação lenta e golpes de área preparados antes da execução. **Guardião:** chefe da masmorra com uma sequência de padrões de ataque. Seus movimentos incluem impacto em área, investida e golpe frontal amplo. O ritmo fica mais intenso quando sua vida diminui. Os ataques especiais apresentam sinais visuais para comunicar a área de perigo. O jogador deve observar esses sinais e escolher entre sair da região, bloquear quando aplicável ou executar uma esquiva.
### 2.5 Progressão
- Ganho de experiência ao derrotar criaturas.
- Evolução por níveis.
- Aumento da experiência necessária a cada nível.
- Aumento da vida máxima em determinados avanços.
- Recuperação da vida ao subir de nível.
- Pontos para desbloquear habilidades passivas.
- Recompensas de moedas e itens.
- Equipamento de arco e armadura.
- Ajuste progressivo da resistência e do dano dos inimigos.
A evolução principal do personagem continua vinculada à sessão atual. O módulo de Jornada salva localmente no navegador os materiais, cristais, insígnias, salas exploradas da expedição, total histórico de recursos coletados, conquistas e contratos diários. Esse armazenamento não é uma conta: não sincroniza entre dispositivos e não salva integralmente personagem, ouro, inventário ou equipamentos.
### 2.6 Interface
A interface reúne nível, moedas, nome e classe do personagem, vida, experiência, recarga da esquiva, objetivos, missão, estado da chave e do portão, minimapa, atalhos de habilidades, mochila, mensagens, menu, configurações e tutorial.
### 2.7 Configurações
O painel oferece opções de qualidade gráfica, sombras e volume. Os níveis gráficos alteram o limite de pixel ratio utilizado pelo renderizador. O modo baixo utiliza um limite reduzido e desativa sombras. Os modos médio e alto permitem limites progressivamente maiores. A opção de áudio controla o volume do teste sonoro disponibilizado no painel. A versão atual ainda não possui trilha musical ou conjunto completo de efeitos sonoros de gameplay integrados ao sistema de volume. As preferências de interface são gravadas localmente no navegador quando o armazenamento está disponível.
---
## 3. Tecnologias utilizadas
| Tecnologia | Responsabilidade |
| --- | --- |
| TypeScript | Linguagem principal e tipagem do código |
| Three.js | Renderização 3D, câmera, materiais e cena |
| Vite | Servidor de desenvolvimento e empacotamento |
| WebGL | Renderização gráfica no navegador |
| HTML | Estrutura da interface |
| CSS | Layout, HUD, menus e adaptação de tela |
| Git | Controle de versão |
| GitHub | Hospedagem do código-fonte |
| GitHub Actions | Automação de build e publicação |
| GitHub Pages | Hospedagem da versão web |
A dependência de execução central é o Three.js. As dependências de desenvolvimento incluem TypeScript, os tipos do Three.js e Vite. As versões declaradas podem ser consultadas em package.json.
### 3.1 Compatibilidade esperada
A aplicação depende de recursos modernos do navegador, incluindo módulos JavaScript, APIs de ponteiro, Canvas, WebGL e recursos de layout CSS. Recomenda-se utilizar uma versão atualizada de um navegador compatível com WebGL. Navegadores antigos, WebViews limitadas ou dispositivos com drivers gráficos problemáticos podem apresentar falhas de renderização. A compatibilidade real deve ser confirmada em testes nos dispositivos de destino.
---
## 4. Como executar localmente
### 4.1 Pré-requisitos
- Node.js em uma versão compatível com Vite 6.
- npm, normalmente incluído na instalação do Node.js.
- Git, caso deseje clonar o repositório pelo terminal.
- Navegador moderno com suporte a WebGL.
A versão 20 do Node.js é utilizada pelo workflow de publicação. Usá-la localmente ajuda a manter o ambiente de desenvolvimento próximo ao ambiente de CI.
### 4.2 Clonar o repositório
    git clone https://github.com/joprozim/MMORPG.git
    cd MMORPG
### 4.3 Instalar dependências
    npm install
O comando instala as dependências declaradas no projeto e prepara o ambiente local.
### 4.4 Iniciar o servidor de desenvolvimento
    npm run dev
O Vite inicia o servidor local e informa no terminal o endereço de acesso. A opção de host permite que o servidor aceite conexões da rede local, conforme a configuração do ambiente. Para testar em outro dispositivo da mesma rede, utilize o endereço de rede exibido pelo Vite, desde que o firewall e a rede permitam a conexão.
### 4.5 Gerar a versão de produção
    npm run build
O comando executa a verificação de TypeScript por meio de tsc -b e, se ela terminar sem erros, gera os arquivos de produção com Vite. O resultado é colocado no diretório dist/.
### 4.6 Visualizar a versão de produção
    npm run preview
O comando inicia o servidor de pré-visualização do Vite para testar o conteúdo compilado. A pré-visualização é útil para encontrar diferenças entre o servidor de desenvolvimento e a saída final.
### 4.7 Sequência recomendada
    npm install
    npm run dev
Durante o desenvolvimento, utilize o servidor local para conferir as alterações. Antes de enviar uma mudança ao repositório, execute:
    npm run build
Só considere a alteração pronta quando a compilação terminar sem erros e os recursos afetados tiverem sido testados.
---
## 5. Controles
Os controles variam de acordo com o dispositivo. A interface móvel possui botões próprios e a versão desktop utiliza teclado e mouse.
### 5.1 Computador
| Ação | Controle |
| --- | --- |
| Movimentar para frente | W ou seta para cima |
| Movimentar para trás | S ou seta para baixo |
| Movimentar para a esquerda | A ou seta para a esquerda |
| Movimentar para a direita | D ou seta para a direita |
| Mirar | Movimento do mouse |
| Atacar | Clique esquerdo |
| Interagir | F ou M |
| Bloquear | Q |
| Esquivar | Espaço ou Shift |
| Habilidade 1 | Tecla 1 |
| Habilidade 2 | Tecla 2 |
| Habilidade 3 | Tecla 3 |
| Abrir ou fechar inventário | I, C ou Tab |
| Aproximar ou afastar câmera | Roda do mouse |
O direcionamento do ataque é calculado a partir da posição do mouse projetada no plano do mundo.
### 5.2 Celular e dispositivos com toque
A interface móvel disponibiliza controles sobrepostos ao cenário.
| Ação | Controle |
| --- | --- |
| Movimentar | Joystick virtual |
| Mirar e atacar | Pressionar, arrastar e soltar o botão ATIRAR |
| Esquivar | Botão de esquiva |
| Bloquear | Botão de defesa |
| Habilidade 1 | Atalho de habilidade 1 |
| Habilidade 2 | Atalho de habilidade 2 |
| Habilidade 3 | Atalho de habilidade 3 |
| Interagir | Botão ABRIR ou INTERAGIR |
| Inventário | Botão de mochila |
A mira por toque utiliza o movimento do ponteiro durante o pressionamento para definir a direção do disparo. Soltar o botão confirma o ataque. O posicionamento e o tamanho dos controles podem variar conforme a resolução e a proporção da tela.
### 5.3 Dicas de controle
- Solte o botão de ataque após definir a direção desejada.
- Observe a linha de mira antes de disparar no celular.
- Utilize a esquiva para sair de ataques com área marcada.
- Mantenha o botão de defesa pressionado enquanto precisar reduzir dano.
- Acompanhe o indicador de recarga antes de tentar esquivar novamente.
- Aproxime-se dos objetos antes de utilizar a interação.
- Utilize o minimapa para reconhecer a estrutura geral da masmorra.
---
## 6. Criação de personagem
A criação acontece antes da entrada na sessão de jogo.
### 6.1 Nome
O nome é informado no campo de identificação do personagem. O limite atual é de 18 caracteres. O valor é tratado como texto de exibição e não funciona como nome de conta ou identificador global.
### 6.2 Classes
#### Guerreiro
O Guerreiro começa com maior força e defesa. Sua velocidade inicial é menor em comparação com a classe Arqueiro. A classe utiliza uma representação visual de arma corpo a corpo, enquanto o sistema de ataque compartilhado ainda mantém a estrutura de projéteis da implementação atual.
#### Arqueiro
O Arqueiro começa com velocidade elevada e atributos distribuídos para favorecer o combate à distância. A classe utiliza o arco visual e o sistema de mira e disparo.
#### Mago
O Mago começa com inteligência elevada e valores diferentes de força e defesa. A representação visual inclui um cajado e um orbe. Os projéteis recebem aparência associada à classe.
### 6.3 Aparência
O jogador pode selecionar variações de tom de pele e cor da armadura. As opções alteram materiais do modelo do personagem.
### 6.4 Atributos
Os atributos apresentados no painel incluem força, defesa, velocidade e inteligência. Os valores iniciais são definidos pela classe. Habilidades passivas podem acrescentar bônus.
### 6.5 Árvore de habilidades
A árvore contém habilidades passivas com requisitos de nível. A implementação atual inclui melhorias de força, defesa, velocidade e inteligência. Cada desbloqueio consome um ponto disponível. Os pontos são concedidos conforme o personagem avança de nível durante a sessão.
---
## 7. Sistemas de combate
### 7.1 Ataque básico
O ataque básico cria um projétil na posição do personagem e o movimenta na direção escolhida. A velocidade, o tempo de vida e o dano do projétil são definidos pelo sistema de gameplay. Existe um intervalo entre disparos para limitar a frequência de ataque.
### 7.2 Mira no computador
O ponteiro do mouse é convertido em uma posição no plano do mundo. A direção entre o personagem e essa posição define o vetor de disparo. O sistema evita depender exclusivamente de selecionar automaticamente o inimigo mais próximo.
### 7.3 Mira no celular
No celular, o jogador pressiona o botão de ataque, arrasta para escolher a direção e solta para disparar. Durante a mira, a interface exibe uma linha e um marcador de destino.
### 7.4 Colisão de projéteis
Os projéteis verificam o trajeto entre a posição anterior e a próxima posição. A colisão com obstáculos é verificada antes da aplicação de dano aos inimigos. Essa ordem evita que um disparo atravesse uma parede e atinja uma criatura que esteja atrás dela.
### 7.5 Esquiva
A esquiva utiliza a direção de movimento atual. Quando não existe direção de movimento significativa, o sistema utiliza a orientação do personagem como referência. O movimento possui duração curta e uma recarga entre utilizações. Durante a janela de esquiva, o personagem recebe um estado temporário de invulnerabilidade utilizado pelos sistemas de dano. O indicador visual informa o progresso da recarga.
### 7.6 Bloqueio
O bloqueio é ativado por um controle de pressionar e manter. Enquanto o estado de defesa estiver ativo, os sistemas de dano aplicáveis utilizam um multiplicador reduzido. O bloqueio não substitui a esquiva. Cada mecanismo tem uma função distinta e pode ser mais adequado dependendo do padrão de ataque.
### 7.7 Habilidades
A barra de atalhos apresenta três habilidades. **Rajada tripla:** dispara três projéteis com pequenas variações de direção. Possui recarga própria. **Poção:** consome uma unidade disponível e recupera parte da vida do personagem. A habilidade não é executada quando não há poções disponíveis. **Explosão arcana:** aplica dano aos inimigos especiais que estiverem dentro do alcance definido e cria um efeito visual de área. Os valores de dano, cura, alcance e recarga estão definidos no código do sistema de progressão e podem ser ajustados durante o balanceamento.
### 7.8 Avisos de ataque
Os ataques especiais utilizam marcadores visuais no chão. O marcador cresce e altera sua opacidade durante a preparação do golpe. A intenção é permitir que o jogador reconheça o ataque antes da execução e reaja de forma consciente.
### 7.9 Padrões do Guardião
O Guardião alterna entre três tipos principais de ataque:
1. **Impacto em área:** aplica dano em uma região ao redor do chefe.
2. **Investida:** desloca o chefe na direção do jogador.
3. **Golpe frontal amplo:** verifica a posição do jogador em relação à direção para a qual o chefe está voltado.
A sequência é alternada por um contador interno. Abaixo de metade da vida, o intervalo entre ações é reduzido.
### 7.10 Comportamentos dos inimigos
Os slimes perseguem o jogador quando ele está dentro do alcance de detecção e podem vagar quando estão distantes. Os morcegos usam movimento aéreo, aproximações e deslocamentos laterais. Os golens avançam em ritmo mais lento e utilizam golpes de área. Os comportamentos são implementados no código e não dependem de um serviço externo de inteligência artificial.
### 7.11 Barras de vida
As criaturas possuem uma representação de vida posicionada sobre o modelo. O preenchimento é atualizado de acordo com a proporção entre vida atual e vida máxima. A barra permite acompanhar visualmente o resultado dos ataques.
---
## 8. Progressão, itens e recompensas
### 8.1 Experiência e níveis
A experiência é concedida por combate e por atividades de exploração e ofício. Descobrir uma sala pela primeira vez na expedição concede 18 XP e 2 cristais. Cada recurso coletado concede 5 XP. Quando a experiência alcança o requisito do próximo nível, o personagem evolui, aumenta a vida máxima e recupera a vida. A exploração não exige derrotar criaturas para conceder suas recompensas.
### 8.2 Moedas e materiais
A economia inicial utiliza três moedas:
- **Ouro:** recompensa de combate, baús e contratos; também é utilizado em aprimoramentos.
- **Cristais:** obtidos ao descobrir salas e em contratos; utilizados em aprimoramentos e receitas.
- **Insígnias:** recompensa dos contratos diários; utilizadas em receitas de ofício.
A coleta automática encontra três materiais no mapa: ervas, minérios e madeira. Os materiais são armazenados no painel Jornada do Aventureiro. A madeira e as insígnias participam de receitas de fabricação.
### 8.3 Raridade real dos equipamentos
Equipamentos especiais encontrados como saque recebem uma raridade aleatória no momento da coleta. As categorias são **Comum, Incomum, Raro, Épico e Lendário**. Cada categoria aplica um multiplicador ao atributo-base do item: 1,00×, 1,10×, 1,25×, 1,45× e 1,75×, respectivamente. A distribuição atual favorece itens comuns e torna itens lendários raros. Os equipamentos do Guardião fazem rolagens independentes; golens também têm uma pequena chance de deixar um equipamento. A raridade aparece no nome e na descrição do item na mochila. Ela não é determinada pelo número de aprimoramentos.
### 8.4 Inventário e equipamento
A mochila recebe os equipamentos especiais encontrados. O jogador pode equipar arcos e armaduras; o item ativo altera o dano do arco ou a defesa. Equipamentos podem ser encontrados em diferentes raridades, e itens repetidos podem ser coletados. O inventário e os equipamentos ainda pertencem à sessão atual e não são sincronizados com servidor.
### 8.5 Ofícios e receitas
O painel Jornada do Aventureiro disponibiliza quatro receitas:
| Receita | Materiais | Efeito |
| --- | --- | --- |
| Poção simples | 2 ervas + 1 minério | Recupera até 35 HP e concede 12 XP |
| Elixir revigorante | 4 ervas + 2 minérios + 1 madeira + 2 cristais | Recupera até 75 HP e concede 20 XP |
| Kit de reforço | 3 minérios + 4 madeiras + 2 insígnias | Aumenta a defesa em 1 na sessão e concede 25 XP |
| Tônico do arqueiro | 3 ervas + 3 madeiras + 2 insígnias + 3 cristais | Aumenta o dano do arco em 2 na sessão e concede 25 XP |
Os consumíveis são preparados e utilizados imediatamente. Os reforços alteram os atributos da sessão atual; não são itens armazenados em slots.
### 8.6 Aprimoramento de equipamento
Arma e armadura podem ser aprimoradas separadamente. Cada melhoria custa 2 minérios, 3 cristais e 50 ouros. A melhoria de arma acrescenta 4 pontos ao dano do arco; a melhoria de armadura acrescenta 2 pontos à defesa e pode atualizar o visual do personagem. Aprimoramentos não mudam a raridade aleatória do item.
### 8.7 Conquistas
As conquistas iniciais reconhecem a primeira sala descoberta, cinco salas exploradas, dez recursos coletados ao longo do tempo, a primeira fabricação, o primeiro aprimoramento e a chegada ao nível 5. A conquista de coleta utiliza um contador histórico cumulativo: consumir materiais em receitas não reduz o total já coletado.
### 8.8 Contratos diários
Os contratos pedem que o jogador descubra três salas, colete três recursos e fabrique um item. Ao concluir as três atividades, a recompensa é de 60 ouros, 8 cristais e 3 insígnias. O progresso diário é reiniciado pela data local do navegador.
### 8.9 Exploração e baú
A primeira descoberta de cada sala de uma expedição concede experiência e cristais. Recursos coletáveis aparecem em salas da masmorra. Um baú interativo também concede moedas e experiência e não pode entregar a mesma recompensa repetidamente na sessão.
### 8.10 Recompensas do chefe e persistência
A derrota do Guardião concede moedas e equipamentos especiais. Cada peça de equipamento recebida faz sua própria rolagem de raridade. Os golens podem deixar equipamentos adicionais com chance reduzida. Materiais, cristais, insígnias, contador histórico de coleta, conquistas, contratos e salas exploradas são salvos no armazenamento local do navegador. O jogo ainda não possui conta, servidor de progressão ou sincronização entre dispositivos. Ouro, nível, atributos, mochila e equipamentos não são um salvamento completo de personagem e podem ser reiniciados ao recarregar a partida.

## 9. Exploração da masmorra
### 9.1 Geração procedural
A masmorra é criada por uma grade de células. Salas são posicionadas dentro dos limites do mapa e conectadas por corredores. O gerador verifica sobreposições durante a colocação das salas e tenta construir um número mínimo de áreas válidas.
### 9.2 Salas e corredores
As salas são conectadas por trajetos horizontais e verticais. Conexões adicionais criam rotas alternativas. A geração inclui áreas para início, chave, portão e chefe.
### 9.3 Portão e chave
Uma chave azul é posicionada em uma área específica. Ao se aproximar, o jogador coleta a chave. O portão dourado pode então ser aberto ao interagir com ele. A interface informa se a chave ainda precisa ser encontrada ou se o caminho já está liberado.
### 9.4 Passagem secreta
Uma porta especial é posicionada junto a uma área escondida. O jogador precisa se aproximar e interagir para revelar a passagem. A célula correspondente da grade é atualizada para permitir a circulação.
### 9.5 Comerciante
O comerciante aparece próximo à região inicial. Ao se aproximar e interagir, o painel de loja pode ser aberto. A compra de poção custa 25 moedas e exige que o jogador tenha vida abaixo do máximo.
### 9.6 Portais
Dois portais conectam regiões diferentes da masmorra. A interação com um portal transporta o personagem para a posição associada ao outro portal.
### 9.7 Evento de suprimentos
Um evento periódico cria um item de suprimentos em uma sala selecionada. Ao se aproximar, o jogador recebe moedas e o evento é removido. Um novo intervalo é iniciado antes de outro aparecimento.
### 9.8 Minimapa
O minimapa representa as células relevantes da masmorra. As cores distinguem áreas comuns, sala secreta, porta bloqueada, chefe e baú. A posição atual do personagem é desenhada como um marcador destacado. O mapa é atualizado em intervalos curtos, em vez de redesenhar continuamente a cada quadro.
---
## 10. Interface e experiência do usuário
### 10.1 Menu principal
O menu principal funciona como entrada da sessão e acesso às configurações. O botão de início conduz ao painel de criação ou configuração inicial do personagem.
### 10.2 Painel de personagem
O painel permite definir nome, classe e aparência. Também exibe os atributos e a árvore de habilidades.
### 10.3 Tutorial inicial
O tutorial apresenta quatro etapas: movimentação; exploração e combate; habilidades e itens; interação com o mundo. O estado de conclusão é registrado no armazenamento local do navegador. Em condições normais, o tutorial não precisa ser repetido após a conclusão no mesmo perfil de navegador.
### 10.4 HUD
O HUD concentra as informações de estado do personagem e da missão. A atualização dos elementos é feita pelos sistemas responsáveis pelos dados correspondentes.
### 10.5 Barra de habilidades
A barra inferior oferece acesso às três habilidades e à mochila. Os atalhos numéricos também podem ser utilizados no computador.
### 10.6 Mensagens
Mensagens contextuais informam eventos como coleta, dano, abertura de portão, compra e derrota de inimigos.
### 10.7 Adaptação de tela
O CSS possui regras específicas para telas menores e dispositivos com ponteiro de toque. A interface móvel reduz alguns elementos e reposiciona controles para preservar espaço de visualização.
---
## 11. Qualidade gráfica e desempenho
### 11.1 Opções gráficas
A configuração de qualidade altera o limite do pixel ratio do renderizador.
| Perfil | Limite de pixel ratio | Sombras |
| --- | ---: | --- |
| Baixo | 0,7 | Desativadas pelo perfil |
| Médio | 1,0 | Dependem da opção de sombras |
| Alto | 1,5 | Dependem da opção de sombras |
O limite é aplicado em conjunto com o pixel ratio reportado pelo dispositivo.
### 11.2 Sombras
A opção de sombras ativa ou desativa o mapa de sombras do renderizador, respeitando a restrição do perfil baixo. Desativar sombras pode reduzir o custo de renderização em dispositivos com GPU limitada.
### 11.3 Dispositivos modestos
Para aparelhos com recursos limitados, recomenda-se iniciar pelo perfil baixo. Fechar outras abas e aplicativos pesados pode ajudar a liberar memória e recursos gráficos. A qualidade visual e a taxa de quadros dependem do navegador, da GPU, do processador, da resolução e da temperatura do dispositivo. Não existe uma garantia universal de FPS para todos os aparelhos.
### 11.4 Boas práticas de desempenho
- Evitar criar geometrias desnecessárias a cada quadro.
- Reutilizar materiais quando possível.
- Remover objetos temporários depois do uso.
- Limitar a quantidade de efeitos simultâneos.
- Atualizar elementos de interface em intervalos apropriados.
- Evitar cálculos pesados sem necessidade.
- Testar em resoluções diferentes.
- Medir o desempenho em aparelhos reais.
### 11.5 Limites atuais
As opções gráficas são ajustes iniciais, não um sistema completo de escalabilidade automática. Ainda são necessários testes comparativos de desempenho e memória em dispositivos móveis de diferentes categorias.
---
## 12. Arquitetura do código
O projeto utiliza módulos TypeScript para separar o motor, os dados do mundo, as entidades e os sistemas de gameplay.
### 12.1 Ponto de entrada
src/main.ts inicializa a cena, o renderizador, a câmera, a masmorra, o personagem e os sistemas de jogo. Também conecta os eventos da interface e organiza a atualização dos sistemas durante a execução.
### 12.2 Motor do jogo
src/core/GameEngine.ts concentra a criação da cena Three.js, câmera, renderizador, iluminação, relógio e ciclo de atualização. O motor limita o delta de tempo utilizado por quadro para reduzir saltos excessivos em situações de travamento momentâneo.
### 12.3 Entrada do jogador
src/core/InputManager.ts interpreta teclado, mouse e eventos de ponteiro. O módulo mantém um estado de entrada consumido pelos sistemas de movimento, mira, ataque, defesa, esquiva, interação e habilidades.
### 12.4 Entidade do jogador
O módulo Player.ts representa o personagem controlado pelo usuário. Ele mantém atributos, modelo visual, movimentação, animação e integração com a colisão do mundo.
### 12.5 Mundo procedural
DungeonGenerator.ts cria a estrutura lógica da masmorra. O resultado contém dimensões, grade de células, salas e pontos de interesse utilizados pelos demais sistemas.
### 12.6 Construção do cenário
ChunkBuilder.ts converte os dados lógicos da masmorra em objetos tridimensionais adicionados à cena. A construção visual deve respeitar os mesmos dados utilizados pela colisão.
### 12.7 Colisão
DungeonCollision.ts centraliza verificações de movimento e de trajetória de projéteis em relação à grade do mapa. Células fora dos limites são tratadas como bloqueadas.
### 12.8 Combate básico
GameplaySystem.ts administra inimigos comuns, disparos, projéteis, baú, recompensas, inventário básico e atualizações de HUD relacionadas ao gameplay.
### 12.9 Progressão e combate especial
ProgressionSystem.ts administra inimigos especiais, chefe, habilidades, recargas, esquiva, dano, efeitos visuais, recompensas e equipamentos.
### 12.10 Portão e chave
DungeonGateSystem.ts controla a coleta da chave, o estado do portão e sua abertura após a condição necessária.
### 12.11 Exploração
ExplorationSystem.ts administra comerciante, passagem secreta, portais e evento de suprimentos.
### 12.12 Interface e qualidade
UIQualitySystem.ts administra menu, configurações, tutorial, minimapa e integração dos atalhos de habilidades.
### 12.13 Estilos
style.css contém a apresentação visual do jogo, incluindo HUD, menus, painéis, botões, controles móveis e regras responsivas.
### 12.14 Documento de continuidade
continuação.txt mantém o histórico de implementação, decisões e tarefas que ainda precisam de validação. Alterações relevantes devem atualizar esse documento.
---
## 13. Estrutura do repositório
    MMORPG/
    ├── .github/
    │   └── workflows/
    │       └── pages.yml
    ├── src/
    │   ├── core/
    │   │   ├── EventBus.ts
    │   │   ├── GameEngine.ts
    │   │   └── InputManager.ts
    │   ├── entities/
    │   │   └── Player.ts
    │   ├── systems/
    │   │   ├── DungeonGateSystem.ts
    │   │   ├── ExplorationSystem.ts
    │   │   ├── GameplaySystem.ts
    │   │   ├── ProgressionSystem.ts
    │   │   └── UIQualitySystem.ts
    │   ├── world/
    │   │   ├── ChunkBuilder.ts
    │   │   ├── DungeonCollision.ts
    │   │   └── DungeonGenerator.ts
    │   ├── main.ts
    │   └── style.css
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── continuação.txt
    └── README.md
A estrutura apresenta os módulos centrais da aplicação. Arquivos adicionais podem ser incluídos conforme o desenvolvimento evoluir.
---
## 14. Build, integração contínua e publicação
### 14.1 Workflow
O arquivo .github/workflows/pages.yml define a automação de publicação. O workflow é acionado por alterações enviadas à branch main ou por execução manual.
### 14.2 Etapa de build
O pipeline utiliza uma máquina Ubuntu e configura Node.js 20. Em seguida, instala as dependências e executa npm install e npm run build.
A etapa de build verifica o TypeScript e gera os arquivos finais com Vite.
### 14.3 Artefato
Após a compilação, o diretório dist é enviado como artefato de publicação do GitHub Pages.
### 14.4 Deploy
O trabalho de publicação depende da conclusão bem-sucedida do build. O GitHub Actions utiliza a ação oficial de deploy do Pages para publicar o artefato.
### 14.5 Verificação
Acompanhe as execuções em https://github.com/joprozim/MMORPG/actions. Uma publicação só deve ser considerada concluída quando o trabalho de deploy estiver com resultado de sucesso. Uma compilação aprovada, isoladamente, não confirma que o deploy terminou.
### 14.6 Endereço publicado
https://joprozim.github.io/MMORPG/
---
## 15. Limitações conhecidas
A documentação deve refletir o comportamento real do software. Os itens abaixo delimitam o escopo da implementação atual.
- O jogo ainda não possui multiplayer online.
- Não existe servidor autoritativo de partidas.
- Não há autenticação ou sistema de contas.
- Não há sincronização de estado entre jogadores.
- Não existe persistência de personagem em nuvem.
- O progresso de jogo não possui salvamento remoto.
- A seleção de personagem configura a sessão atual.
- O sistema de áudio ainda não contém trilha musical integrada.
- O controle de volume está associado ao teste sonoro disponível nas configurações.
- A otimização gráfica ainda precisa de medições em aparelhos reais.
- O balanceamento de combate pode mudar durante o desenvolvimento.
- Os padrões de inimigos precisam de validação em sessões completas.
- Os controles móveis devem ser testados em diferentes tamanhos de tela.
- A geração procedural pode exigir ajustes para melhorar variedade e conectividade.
- A compatibilidade depende dos recursos do navegador e do dispositivo.
- A publicação web não substitui testes locais de gameplay.
Essas limitações identificam funcionalidades que ainda não fazem parte da versão atual ou que precisam de validação adicional.
---
## Menu principal — interface atual
O menu inicial apresenta a identidade visual do projeto, chamada para iniciar uma expedição, acesso à criação/seleção do personagem, atalho para a Jornada do Aventureiro, configurações e tela Sobre. O layout adapta sua composição para telas menores. A tela Sobre informa o estado de acesso antecipado e evita apresentar conteúdo planejado como funcionalidade já entregue.

## 16. Roteiro de desenvolvimento
O roteiro é uma referência de planejamento e não uma promessa de entrega em uma versão específica.
### 16.1 Validação do gameplay
- Testar movimento e colisão em diferentes direções.
- Validar o disparo e a colisão de projéteis.
- Conferir a resposta dos inimigos comuns.
- Testar cada padrão de ataque do Guardião.
- Validar esquiva e bloqueio em computador e celular.
- Conferir recargas e efeitos das habilidades.
- Avaliar a legibilidade das barras de vida.
- Ajustar os valores de dano e resistência.
### 16.2 Mundo e exploração
- Aumentar a variedade de salas.
- Melhorar as rotas alternativas.
- Revisar a distribuição de pontos de interesse.
- Expandir a quantidade de eventos.
- Desenvolver áreas temáticas.
- Adicionar personagens não jogáveis e diálogos.
- Ampliar as atividades do comerciante.

#### Expansão de regiões e atividades planejadas
As próximas expansões de conteúdo estão em planejamento e não fazem parte da versão jogável até serem implementadas e testadas.

**Regiões propostas**
- Cripta Antiga — relíquias e mecanismos secretos.
- Minas Abandonadas — mineração e exploração de túneis.
- Floresta Corrompida — coleta e investigação da origem da corrupção.
- Ruínas Celestes — desafios de exploração e monumentos antigos.
- Fortaleza do Guardião — expedição final e desafios avançados.

**Atividades propostas**
- Escoltar caravanas e resgatar personagens.
- Resolver enigmas e mecanismos ambientais.
- Entregar encomendas entre NPCs.
- Descobrir mapas, esconderijos e tesouros.
- Colecionar relíquias e mascotes.
- Desenvolver reputação com NPCs e facções.
- Desenvolver uma cidade central com ferreiro, alquimista e cartógrafo.
- Adicionar missões semanais e eventos de temporada.


### 16.3 Personagem e progressão
- Expandir as árvores de habilidades.
- Criar mais equipamentos.
- Desenvolver atributos com efeitos claramente definidos.
- Melhorar a apresentação do inventário.
- Adicionar opções de personalização.
- Projetar persistência de progresso para uma etapa futura.
### 16.4 Combate
- Ampliar o repertório de inimigos.
- Criar padrões adicionais para chefes.
- Refinar as animações de ataque.
- Melhorar a leitura visual dos avisos.
- Revisar o equilíbrio entre classes.
- Expandir efeitos visuais e sonoros.
- Testar o desempenho com muitos inimigos ativos.
### 16.5 Interface
- Refinar a navegação entre painéis.
- Melhorar a acessibilidade dos controles.
- Revisar a escala em telas pequenas.
- Integrar o áudio real ao controle de volume.
- Ampliar as opções de configuração.
- Melhorar a apresentação de objetivos e recompensas.
### 16.6 Infraestrutura futura
Recursos como multiplayer, contas, servidores, salvamento em nuvem e economia compartilhada exigem arquitetura e serviços próprios. Eles não devem ser tratados como simples extensões da interface atual.
---
## 17. Testes e critérios de qualidade
### 17.1 Compilação
Toda alteração deve passar por npm run build. O comando deve terminar sem erros de TypeScript ou de empacotamento.
### 17.2 Teste de inicialização
- Abrir a aplicação em um navegador compatível.
- Confirmar que a cena 3D aparece.
- Confirmar que o menu principal responde.
- Criar ou configurar o personagem.
- Entrar na sessão sem erros visíveis no console.
### 17.3 Teste de controles
- Testar as quatro direções de movimento.
- Confirmar que o personagem respeita paredes.
- Testar mira e disparo.
- Testar os botões de toque.
- Confirmar que ações de pressionar e soltar são liberadas corretamente.
- Testar defesa e esquiva.
- Verificar a interação com objetos.
### 17.4 Teste de combate
- Atacar inimigos comuns.
- Confirmar a redução da barra de vida.
- Verificar a remoção de projéteis após impacto.
- Confirmar que paredes bloqueiam projéteis.
- Observar os padrões de ataque especiais.
- Conferir a aplicação de dano e invulnerabilidade.
- Testar as três habilidades.
### 17.5 Teste de progressão
- Derrotar criaturas.
- Coletar recompensas.
- Conferir experiência e nível.
- Conferir o aumento de vida máxima.
- Desbloquear uma habilidade passiva.
- Equipar itens.
- Utilizar poções.
### 17.6 Teste de exploração
- Encontrar a chave.
- Abrir o portão.
- Descobrir a passagem secreta.
- Interagir com o comerciante.
- Comprar uma poção.
- Utilizar os portais.
- Coletar o evento de suprimentos.
- Abrir o baú.
### 17.7 Teste de interface

- Conferir a barra de habilidades.
- Testar a interface em resoluções diferentes.
- Verificar o comportamento com menus abertos.
- Testar a versão hospedada, não apenas o servidor local.

## 18. Solução de problemas

### 18.1 Tela vazia ou erro de renderização

Verifique se o navegador oferece suporte a WebGL. Atualize o navegador e recarregue a página. Se o problema persistir, abra as ferramentas de desenvolvedor e verifique erros no console.

### 18.2 Lentidão

Selecione o perfil gráfico baixo e desative sombras. Feche abas que não estejam sendo utilizadas. Em dispositivos móveis, aguarde o aparelho esfriar caso o desempenho tenha diminuído após uso prolongado.

### 18.3 Controles de toque sem resposta

Confirme se o navegador permite eventos de ponteiro e se a página foi carregada completamente. Verifique se algum painel está aberto sobre a área de jogo. Menus e tutorial podem bloquear a atualização do gameplay intencionalmente.

### 18.4 Personagem sem movimento

Confirme se o personagem foi configurado e se a sessão já começou. No computador, teste WASD ou as setas. No celular, utilize o joystick virtual.

### 18.5 Ataque sem atingir o alvo

Confira a direção da mira e a distância até o alvo. Projéteis são bloqueados por paredes e obstáculos. A linha de mira no celular ajuda a identificar a direção escolhida.

### 18.6 Portão bloqueado

O jogador precisa encontrar a chave azul antes de interagir com o portão. A interface de objetivo informa o estado da chave e do portão.

### 18.7 Comerciante não abre

Aproxime-se do comerciante e utilize a ação de interação. A distância de interação é limitada. Verifique também se outro painel está bloqueando a sessão.

### 18.8 Publicação não atualiza

Acesse a página de Actions do repositório. Verifique se o workflow mais recente terminou com sucesso, incluindo a etapa de deploy. Se o build falhar, consulte os logs da etapa que apresentou erro.

### 18.9 Versão local funciona, mas o site não

Confira o resultado de npm run build e o estado do GitHub Pages. Verifique se a branch publicada e a configuração de origem do Pages correspondem ao workflow do repositório.

---

## 19. Como contribuir

Contribuições devem preservar a estabilidade dos sistemas existentes e manter a documentação atualizada.

### 19.1 Antes de alterar

- Leia a implementação do sistema que será modificado.
- Verifique os módulos que dependem dele.
- Identifique os controles relacionados.
- Confira o histórico em continuação.txt.
- Evite substituir arquivos inteiros sem necessidade.
- Preserve recursos que já estejam funcionando.

### 19.2 Durante o desenvolvimento

- Mantenha as responsabilidades dos módulos claras.
- Prefira alterações pequenas e verificáveis.
- Utilize os tipos existentes do TypeScript.
- Evite dependências desnecessárias.
- Libere geometrias e materiais de objetos temporários quando forem removidos.
- Trate entradas de teclado e ponteiro de forma consistente.
- Considere dispositivos com telas pequenas.
- Não declare um teste como aprovado sem executá-lo.

### 19.3 Antes de enviar

- Execute npm run build.
- Teste o comportamento alterado.
- Revise o console do navegador.
- Atualize o README se o comportamento público mudar.
- Atualize continuação.txt com o que foi feito e o que falta validar.
- Descreva claramente o objetivo do commit.

### 19.4 Relato de problemas

Ao abrir uma issue, informe navegador e versão, sistema operacional, tipo de dispositivo, passos para reproduzir, resultado esperado, resultado observado e mensagens relevantes do console. Não inclua senhas, tokens ou informações privadas em issues.

---

## 20. Segurança e privacidade

A versão atual é executada no navegador e não implementa autenticação de usuários nem comunicação com um servidor de jogo próprio.
As configurações locais utilizam o armazenamento do navegador para preservar preferências e o estado de conclusão do tutorial. Como não há sistema de contas nesta versão, não existe sincronização de preferências ou progresso entre dispositivos.
Não insira credenciais, chaves privadas ou tokens no código-fonte. Informações sensíveis não devem ser enviadas ao repositório.
Caso serviços online sejam adicionados no futuro, será necessário documentar o tratamento de dados, os limites de confiança do cliente e as medidas de segurança correspondentes.

---

## 21. Licença e uso

O repositório deve ser consultado para verificar a existência e os termos de uma licença formal. Na ausência de um arquivo de licença, não presuma que o código esteja liberado para redistribuição, sublicenciamento ou uso comercial irrestrito.
Antes de reutilizar código, modelos, imagens, sons ou outros recursos, verifique os direitos e as condições aplicáveis a cada material.

---

## 22. Créditos e manutenção

**Projeto:** MMORPG — Dungeon  
**Repositório:** [joprozim/MMORPG](https://github.com/joprozim/MMORPG)  
**Tecnologia 3D:** [Three.js](https://threejs.org/)  
**Ferramenta de build:** [Vite](https://vite.dev/)  
**Linguagem:** [TypeScript](https://www.typescriptlang.org/)  
**Hospedagem:** [GitHub Pages](https://pages.github.com/)  
**Automação:** [GitHub Actions](https://github.com/features/actions)
O projeto é desenvolvido de forma incremental. A documentação acompanha a implementação existente e deve ser revisada sempre que controles, sistemas, comandos ou requisitos forem alterados.

---

## 23. Referência rápida

| Informação | Valor |
| --- | --- |
| Nome do projeto | MMORPG — Dungeon |
| Tipo de aplicação | Jogo 3D para navegador |
| Modo atual | Um jogador, sessão local |
| Linguagem principal | TypeScript |
| Renderização | Three.js / WebGL |
| Ferramenta de build | Vite |
| Gerenciador de pacotes | npm |
| Desenvolvimento | npm run dev |
| Build | npm run build |
| Pré-visualização | npm run preview |
| Diretório de saída | dist/ |
| Branch principal | main |
| Publicação | GitHub Pages |
| Workflow | .github/workflows/pages.yml |
| Histórico de continuidade | continuação.txt |
### Links úteis

- [Abrir o jogo](https://joprozim.github.io/MMORPG/)
- [Código-fonte](https://github.com/joprozim/MMORPG)
- [Issues](https://github.com/joprozim/MMORPG/issues)
- [Pull requests](https://github.com/joprozim/MMORPG/pulls)
- [Execuções do GitHub Actions](https://github.com/joprozim/MMORPG/actions)
- [Three.js](https://threejs.org/)
- [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)

---

## 24. Glossário técnico

Esta seção apresenta conceitos utilizados na implementação e serve como referência para manutenção e revisão de código.

### Cena 3D
Reúne os objetos visuais renderizados pelo Three.js.

### Renderizador
Converte a cena e a câmera em imagem para a tela.

### Câmera
Define o enquadramento em perspectiva e acompanha o jogador.

### Delta de tempo
Representa o intervalo entre atualizações e orienta movimento e animações.

### Entrada
Armazena estados de teclado, mouse e toque para os sistemas de jogo.

### Joystick
Converte o deslocamento do dedo em direção de movimento.

### Mira
Define o vetor utilizado para direcionar os projéteis.

### Projétil
Objeto temporário com direção, velocidade, dano e tempo de vida.

### Colisão
Impede movimento através de células bloqueadas e verifica trajetórias de disparo.

### Grade
Representação lógica de salas, corredores, paredes e pontos de interesse.

### Sala procedural
Área posicionada pelo gerador dentro dos limites do mapa.

### Corredor
Trecho que conecta salas e permite navegar pela masmorra.

### Chave
Objeto coletável necessário para liberar o portão principal.

### Portão
Obstáculo de progressão que muda de estado após a interação válida.

### Passagem secreta
Acesso escondido revelado pela interação do jogador.

### Comerciante
Personagem de exploração que disponibiliza a compra de poções.

### Portal
Ponto de transporte entre alas da masmorra.

### Evento
Objeto temporário que concede recompensa quando coletado.

### Minimapa
Representação em Canvas da grade e da posição do jogador.

### Slime
Inimigo comum com perseguição e movimento errante.

### Morcego
Inimigo especial com deslocamento aéreo e ataque de mergulho.

### Golem
Inimigo especial resistente que prepara golpes de área.

### Guardião
Chefe que alterna impacto, investida e golpe frontal.

### Telegráfico de ataque
Aviso visual que antecipa a região ou direção de um ataque.

### Esquiva
Movimento rápido com janela curta de invulnerabilidade e recarga.

### Bloqueio
Estado defensivo que reduz o dano recebido.

### Experiência
Recurso acumulado para avançar de nível.

### Nível
Indicador da evolução do personagem e dos requisitos de progressão.

### Atributos
Valores de força, defesa, velocidade e inteligência.

### Equipamento
Itens de arco e armadura que alteram parâmetros do personagem.

### HUD
Conjunto de indicadores visíveis durante a sessão.

### Tutorial
Apresentação inicial das ações fundamentais do jogo.

### Pixel ratio
Parâmetro que influencia a resolução interna do renderizador.

### WebGL
Tecnologia gráfica utilizada pelo navegador para renderização 3D.

### Vite
Ferramenta de desenvolvimento e empacotamento da aplicação.

### TypeScript
Linguagem utilizada para implementar a lógica com tipagem estática.

### Build
Processo que verifica e gera os arquivos de produção.

### GitHub Actions
Serviço que executa automaticamente o pipeline de compilação e deploy.

### GitHub Pages
Serviço que hospeda os arquivos compilados do jogo.

### Continuidade
Registro das decisões, tarefas concluídas e validações pendentes.

---

## 25. Checklist de manutenção

- [ ] Preservar os identificadores HTML utilizados pelos módulos TypeScript.
- [ ] Verificar os controles de toque após qualquer alteração de CSS.
- [ ] Manter a proporção correta da câmera após redimensionar o canvas.
- [ ] Limpar estados de entrada quando a janela perder o foco.
- [ ] Refletir mudanças na grade lógica no minimapa.
- [ ] Remover objetos temporários e liberar recursos gráficos associados.
- [ ] Revisar valores de combate após alterações de progressão.
- [ ] Testar uma sessão completa desde o menu até o chefe.
- [ ] Não declarar suporte multiplayer sem infraestrutura correspondente.
- [ ] Identificar recursos futuros como planejamento, não como entrega existente.
- [ ] Confirmar build e deploy separadamente.
- [ ] Testar a versão hospedada após a publicação.
- [ ] Manter os comandos alinhados aos scripts do package.json.
- [ ] Evitar inserir credenciais ou tokens no repositório.
- [ ] Atualizar o arquivo de continuidade após mudanças importantes.
- [ ] Verificar o funcionamento em telas pequenas e grandes.
- [ ] Medir desempenho em aparelhos reais antes de divulgar FPS.
- [ ] Revisar o tempo de preparação dos ataques especiais.
- [ ] Confirmar que a esquiva respeita a colisão do cenário.
- [ ] Verificar que o bloqueio é liberado ao soltar o controle.
- [ ] Conferir a atualização das barras de vida após dano.
- [ ] Validar as recompensas e o estado de coleta.
- [ ] Conferir se o inventário reflete o item equipado.
- [ ] Testar a compra do comerciante com saldo suficiente e insuficiente.
- [ ] Verificar o estado do portão antes e depois da chave.
- [ ] Confirmar que o portal termina em uma posição navegável.
- [ ] Revisar legibilidade do minimapa e dos objetivos.
- [ ] Testar o tutorial após limpar os dados locais.
- [ ] Conferir o comportamento das configurações após recarregar a página.
- [ ] Evitar criar geometrias desnecessárias em cada quadro.

---

_Documentação técnica do MMORPG — Dungeon. O conteúdo deve ser revisado sempre que os recursos, controles, comandos ou arquitetura do projeto forem alterados._
