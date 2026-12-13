# MySQL — as quatro tabelas do instrumento

`schema.sql` é DDL puro, gerado de `inc/class-schema.php` (a fonte). Aplicar duas
vezes é aplicar uma: todo `CREATE` é `IF NOT EXISTS`.

    mysql -u USUARIO -p BANCO < schema.sql

Prefixo `wp_` — troque se a instalação usar outro, nos dois lugares (aqui e no
PHP).

## Quarenta e nove tabelas viraram quatro

| tabela | etapa do protocolo | o que ela guarda |
|---|---|---|
| `wp_ea_casos` | 1 · triagem | todo caso que chegou, **inclusive o excluído e o que não gera estudo** — é o denominador da pesquisa. Sem nome e sem CNPJ. A medida "antes" e as seis marcas de tempo. |
| `wp_ea_estudos` | 2 · estudo | o resultado inteiro do motor, congelado, com `motor_hash` — o que permite refazer o caso em 2029 |
| `wp_ea_termos` | 4 · termo | regime escolhido, gatilhos **em reais**, a explicação do fundador e o documento congelado no aceite |
| `wp_ea_revisoes` | 5 · revisão | premissas contra realizado, e `confronto_registrado` — sem ele, "mantive" e "não olhei" ficam indistinguíveis |

## O que NÃO está no SQL, de propósito

Três regras não cabem no MySQL de hospedagem compartilhada e moram em
`inc/class-acesso.php`, que é a única porta de escrita:

1. o motivo obrigatório na divergência (CHECK ignorado antes da 8.0.16)
2. a recusa de revisão "revista" sem confronto registrado
3. o isolamento entre escritórios — em Postgres era RLS, aqui é código

A terceira é a que exige atenção: **ela nunca foi testada contra um MySQL de
verdade.** Ver o LEIA-ME da raiz.
