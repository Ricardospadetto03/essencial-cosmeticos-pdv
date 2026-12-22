const crypto = require('crypto');
const bcrypt = require('bcrypt');
const userRepository = require('../repositories/userRepository');

const DEFAULT_USERS = [
  {
    name: 'Administrador',
    email: 'admin@essencial.com',
    passwordEnv: 'INITIAL_ADMIN_PASSWORD',
    role: 'ADMIN',
  },
  {
    name: 'Funcionário',
    email: 'funcionario@essencial.com',
    passwordEnv: 'INITIAL_EMPLOYEE_PASSWORD',
    role: 'FUNCIONARIO',
  },
];

/**
 * Cria os usuários iniciais apenas na primeira execução (tabela vazia).
 * A senha vem da variável de ambiente ou é sorteada, e nunca fica no código.
 * Depois disso o admin gerencia os usuários pela tela de Usuários.
 * @returns {Promise<{ email: string, password: string }[]>} acessos criados agora
 */
async function seedUsers() {
  if ((await userRepository.countUsers()) > 0) {
    return [];
  }

  const created = [];
  for (const { passwordEnv, ...user } of DEFAULT_USERS) {
    const password = process.env[passwordEnv] || crypto.randomBytes(9).toString('base64url');
    const passwordHash = await bcrypt.hash(password, 10);
    await userRepository.createUser({ ...user, password: passwordHash });
    created.push({ email: user.email, password });
  }

  return created;
}

/** Texto mostrado uma única vez, na primeira execução. */
function describeAccess(created) {
  return [
    'Usuários iniciais criados. Anote agora, porque as senhas não serão mostradas de novo:',
    ...created.map(({ email, password }) => `${email}  senha: ${password}`),
    'Troque as senhas na tela de Usuários.',
  ].join('\n');
}

module.exports = {
  seedUsers,
  describeAccess,
};
