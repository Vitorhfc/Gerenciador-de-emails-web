# Painel de Planilhas
Cards para as abas EMAILS, PROJETOS e SITES de uma planilha Google, com busca, filtros, criar/editar/excluir, modo offline, backup JSON e fundo personalizável.

## Instalar e rodar
Não há dependências. Módulos ES não funcionam via file://. Use o Live Server do VS Code ou `python -m http.server 8000` e abra http://localhost:8000.

## API
1. Publique o Apps Script como app da Web.
2. Em Configurações, cole a URL (/exec) e o token.
3. Mude o seletor para "Online - Google Sheets".

A planilha precisa ter as três abas com todas as colunas do schema (maiúsculas/minúsculas são toleradas).

## Offline
É o modo padrão e começa com dados fictícios. Dados locais e cache online são separados: não há envio automático do offline para a planilha. Se a rede falhar no modo online, o cache aparece somente para leitura.

## Backup
Exporta o que está carregado. Importar substitui os dados locais e muda para offline.

## Segurança
Senhas, token, cache e backup ficam em texto puro. A máscara é apenas visual. Use só em computador pessoal e não publique backups.
