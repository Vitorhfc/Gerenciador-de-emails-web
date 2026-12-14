export const SHEETS = {
  EMAILS: {
    columns: ['LETRA', 'EMAIL', 'SENHAS', 'TIPO_CONTA', 'CODIGO_RECUPERACAO'],
    title: 'EMAIL', filter: 'TIPO_CONTA'
  },
  PROJETOS: {
    columns: ['Nome do projeto', 'Tipo de projeto', 'Linguagem do projeto', 'Status do projeto', 'Público no git', 'Link do github', 'Projeto publicado', 'Onde foi publicado', 'Link do projeto publicado', 'Link onde o projeto está hospedado', 'Email usado na publicação do projeto', 'Credenciais necessárias'],
    title: 'Nome do projeto', filter: 'Status do projeto'
  },
  SITES: {
    columns: ['SITES', 'Categoria', 'Login', 'Email', 'Usuario', 'Senha', 'Link'],
    title: 'SITES', filter: 'Categoria'
  }
};
export const SECRETS = ['SENHAS', 'CODIGO_RECUPERACAO', 'Senha', 'Credenciais necessárias'];
export const STATUS = { 'Em produção': 'prod', 'Em desenvolvimento': 'dev', 'Pendente': 'pend' };
export const KEYS = { settings: 'painel:settings', local: 'painel:local', cache: 'painel:cache' };
