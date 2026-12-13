# Em que regime

Site e ferramenta do **emqueregime.com.br**: o estudo de abertura que o contador faz com o fundador antes do CNPJ. Mostra a carga do Simples (por dentro e por fora do DAS), do Presumido e do Real em três cenários de faturamento, o crédito que o cliente empresa aproveita, o fator R e o ponto em que a escolha muda.

É a ferramenta do projeto de pesquisa de mestrado "Em que regime nascer". O site e a ferramenta não citam a instituição até a aprovação. Gratuita e de código aberto, sob a [licença MIT](LICENSE).

## O que tem aqui

| Pasta | O que é |
|---|---|
| `tema/em-que-regime/` | Tema WordPress do site: página inicial, estudo, notícias e guias (texto da semana, por assunto, guias e respostas rápidas), páginas e rodapé |
| `plugin/em-que-regime/` | Plugin do estudo: shortcodes `[emqueregime_estudo]` e `[emqueregime_exemplo]`, o motor empacotado e o registro da pesquisa (schema e classe de acesso) |
| `motor/` | O motor de cálculo em TypeScript (`lib/`) e o script que gera o bundle do plugin |
| `testes/` | As 9 suítes do motor (432 asserções) |
| `banco/` | Os schemas (MySQL do plugin; Postgres do produto de origem, só como referência) |
| `componentes/`, `docs/` | As telas React de origem e a documentação do motor e do plano de construção |

**Regra que não se quebra:** nenhuma regra fiscal em PHP. O cálculo roda no navegador, pelo motor; o PHP só guarda o resultado.

## Instalar no WordPress

1. **Tema:** compacte `tema/em-que-regime/` em `em-que-regime.zip` e envie em Aparência › Temas › Adicionar novo tema › Enviar tema. Ao ativar, o tema cria as páginas que faltarem (Estudo de abertura, Notícias e guias, Webinars, Newsletter, Para escritórios, A pesquisa, Entrar, Início), os cinco assuntos (Reforma, Abertura, Fator R e folha, Simples e anexos, Escritório) e a etiqueta `resposta-rapida`, e define a página inicial e a de posts. Não apaga nada.
2. **Plugin:** compacte `plugin/em-que-regime/` e envie em Plugins › Adicionar novo › Enviar plugin. Ative.
3. **Plugins do Caderno e Contatia** (do Drive, não estão neste repositório):
   - Caderno Newsletter 1.8.3: formulários da Newsletter, da página inicial e de Para escritórios (lista "Escritórios").
   - Caderno Cursos 1.4.4: `/cursos/`. Deixe a venda desligada; os cursos são gratuitos.
   - Caderno Webinar 0.7.0: agenda na página Webinars (`[caderno_webinar_agenda]`).
   - Contatia 0.18.0: divulgação só a escritórios de contabilidade, com saída em um clique. Importa a lista "Escritórios" do Caderno Newsletter.
4. **Configurações › Links permanentes:** "Nome do post" (base de categoria `assunto`).
5. **Editor:** o site usa o plugin Classic Editor (editor clássico para todos). Os blocos "Em resumo", "A conta" e "Para levar" entram pela aba Código, com as classes `resumo`, `conta` (com `<div class="num">`) e `para-levar`.
6. Apague o post "Olá, mundo!" e a página de exemplo do WordPress.

Para gerar os zips: `bash ferramentas/empacotar.sh` (cria `dist/`).

## Escrever no blog

- **Assunto:** escolha uma das cinco categorias. A cor e a capa saem dela; uma imagem destacada substitui a capa.
- **Resposta rápida:** marque a etiqueta `resposta-rapida`. O resto aparece como "Guia completo".
- **Texto da semana:** fixe o post ("Fixar no topo do blog").
- **Resumo:** o campo "Resumo" vira a linha de apoio do título e o texto dos cartões.
- **Blocos prontos** (Inserir › Padrões › Em que regime): Em resumo, A conta, Para levar. Os títulos H2 viram o índice "Neste guia".

## Conferir

```bash
# motor: 9 suítes, 432 asserções (precisa do TypeScript 5.x)
TSC=/caminho/do/tsc node testes/rodar.mjs
# plugin: a regra "nenhum $wpdb fora da classe de acesso" e o isolamento por escritório
php plugin/em-que-regime/testes/teste-acesso.php
# bundle do navegador
ESBUILD=/caminho/do/esbuild node motor/empacotar-abertura.mjs
```

Testado em WordPress 7.1.4 com PHP 8.3 (SQLite), junto com os quatro plugins acima.

## Falta

- Motor: receita separada por atividade e por anexo, com o fator R por atividade.
- Alíquota de trabalho de IBS+CBS (hoje 11,3%, TCU) depois da votação da CBS.
- Área do escritório (login por link no e-mail, casos, termo em PDF, revisão): o registro existe no plugin; as telas ainda não.
- Teste de isolamento entre escritórios num MySQL real antes de qualquer dado.
