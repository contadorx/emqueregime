# Postgres — as 53 migrations do produto de origem

São o schema de REFERÊNCIA, não o do instrumento. Aplicam-se em ordem num
Postgres limpo e reaplicam sem erro (conferido com `ferramentas/rodar-migrations.mjs`
no repositório de origem: 52 de 52, duas passadas).

O instrumento usa as **quatro tabelas MySQL** em `../mysql/`. Estas 53 estão aqui
porque elas são o que o MySQL espelha, e porque três delas contêm as regras que
subiram para a classe de acesso quando o MySQL não as sustenta:

- `0001_baseline_reconstruido.sql` — o schema inteiro, reconstruído
- `0052_termo_recomendacao_e_decisao.sql` — o CHECK que exige motivo na
  divergência. O MySQL ignora CHECK até a 8.0.16, então a regra virou código em
  `inc/class-acesso.php`
- `0068_validade_dos_links.sql` — prazo e revogação de link público
- `0070_bucket_logos.sql` e `0071_codigo_de_caso.sql` — as duas últimas, escritas
  em 04/12/2026. **Não confirmadas como aplicadas em produção.**

Sem dados. Ver o LEIA-ME da raiz.
