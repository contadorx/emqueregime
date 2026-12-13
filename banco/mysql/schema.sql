-- ═══════════════════════════════════════════════════════════════════════
-- As quatro tabelas do instrumento — gerado de inc/class-schema.php
-- Prefixo `wp_`: troque se a instalação usar outro.
-- Gerado em 2026-12-13 · versão de schema 1
-- ═══════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS wp_ea_casos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(8) NOT NULL COMMENT 'alfabeto de lib/caso.ts, sem I O 0 1',
  escritorio_id BIGINT UNSIGNED NOT NULL COMMENT 'wp_users.ID — sem FK de proposito, ver o cabecalho',
  apelido VARCHAR(120) NULL COMMENT 'NUNCA vai a exportacao: e o reconhecimento interno do escritorio',

  setor VARCHAR(20) NOT NULL,
  perfil_clientes_pct_pj DECIMAL(5,4) NULL COMMENT 'fracao 0..1',
  clientes_credito_pct DECIMAL(5,4) NULL COMMENT 'fracao 0..1; NULL = pergunta sem resposta, 0 = nenhum aproveita',
  receita_projetada_mensal DECIMAL(14,2) NULL,
  folha_mensal DECIMAL(14,2) NULL,
  prolabore_mensal DECIMAL(14,2) NULL,
  anexo_pretendido TINYINT UNSIGNED NULL,

  etapa1_categoria ENUM('excluido','sem_escolha_legal','falta_dado','escolha_obvia','ha_decisao') NOT NULL,
  etapa1_criterio VARCHAR(60) NOT NULL COMMENT 'chave estavel: vai ao CSV, nao pode mudar no meio do campo',
  etapa1_motivo TEXT NULL COMMENT 'o texto, que pode mudar de redacao',
  tipo_excluido ENUM('filial','grupo','contratante_unico') NULL COMMENT 'secao 4.2',

  regime_pretendido VARCHAR(40) NULL COMMENT 'a medida ANTES',
  regime_pretendido_porque TEXT NULL,
  antes_registrado_em DATETIME NULL COMMENT 'nao-nulo = travado contra edicao',

  criado_em DATETIME NOT NULL,
  triagem_em DATETIME NULL,
  estudo_em DATETIME NULL,
  reuniao_em DATETIME NULL,
  termo_em DATETIME NULL,
  revisao_em DATETIME NULL,

  PRIMARY KEY (id),
  UNIQUE KEY ea_casos_codigo (codigo),
  KEY ea_casos_escritorio (escritorio_id),
  KEY ea_casos_categoria (etapa1_categoria)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wp_ea_estudos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  caso_id BIGINT UNSIGNED NOT NULL,

  entrada_json LONGTEXT NOT NULL,
  resultado_json LONGTEXT NOT NULL COMMENT 'o retorno inteiro do motor, congelado',
  cenarios_aliquota_json LONGTEXT NULL COMMENT 'os DOIS cenarios de aliquota, secao 4.4',
  ponto_de_virada_json LONGTEXT NULL COMMENT 'receita, %% PJ e folha em que a resposta muda',
  memoria_json LONGTEXT NULL COMMENT 'a conta em seis passos, congelada — ver EstudoAbertura.memoria',

  motor_versao VARCHAR(40) NOT NULL,
  motor_hash CHAR(64) NOT NULL COMMENT 'sha256 do bundle servido naquele dia',
  regras_versao VARCHAR(40) NULL,
  gerado_em DATETIME NOT NULL,

  PRIMARY KEY (id),
  KEY ea_estudos_caso (caso_id),
  KEY ea_estudos_hash (motor_hash)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wp_ea_termos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  caso_id BIGINT UNSIGNED NOT NULL,

  regime_escolhido VARCHAR(40) NOT NULL,
  tipo_decisao ENUM('seguir','divergir','adiar') NOT NULL COMMENT 'ver lib/termo.ts',
  motivo_divergencia TEXT NULL COMMENT 'obrigatorio quando divergir — exigido pela classe de acesso',
  premissas_json LONGTEXT NULL,
  ponto_de_virada_json LONGTEXT NULL,

  gatilho_receita_mensal DECIMAL(14,2) NULL COMMENT 'em REAIS, nao em %',
  gatilho_perfil_clientes_pct DECIMAL(5,4) NULL,
  gatilho_folha_mensal DECIMAL(14,2) NULL COMMENT 'em REAIS',
  proxima_janela DATE NULL,

  explicacao_do_fundador TEXT NULL COMMENT 'texto livre: NAO vai a exportacao',

  documento_html LONGTEXT NULL COMMENT 'congelado no aceite',
  aceite_em DATETIME NULL,
  aceite_ip VARBINARY(16) NULL COMMENT 'NAO vai a exportacao',
  aceite_hash CHAR(64) NULL,
  criado_em DATETIME NOT NULL,

  PRIMARY KEY (id),
  KEY ea_termos_caso (caso_id)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wp_ea_revisoes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  caso_id BIGINT UNSIGNED NOT NULL,
  janela ENUM('2027-09','2028-03','2028-09') NOT NULL,

  receita_realizada_media_mensal DECIMAL(14,2) NULL,
  meses_de_faturamento TINYINT UNSIGNED NULL,
  perfil_clientes_pct_pj_atual DECIMAL(5,4) NULL,
  folha_mensal_atual DECIMAL(14,2) NULL,

  gatilho_receita TINYINT(1) NOT NULL DEFAULT 0,
  gatilho_perfil TINYINT(1) NOT NULL DEFAULT 0,
  gatilho_folha TINYINT(1) NOT NULL DEFAULT 0,
  confronto_registrado TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'sem isto, mantida e nao-olhada ficam iguais',

  escolha_revista TINYINT(1) NOT NULL DEFAULT 0,
  decisao_nova VARCHAR(40) NULL,
  observacao TEXT NULL COMMENT 'texto livre: NAO vai a exportacao',
  registrado_em DATETIME NOT NULL,

  PRIMARY KEY (id),
  UNIQUE KEY ea_revisoes_caso_janela (caso_id, janela),
  KEY ea_revisoes_janela (janela)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

