import { banco, salvarPedidos, salvarUsuarios, simularRede } from '../mocks/banco';
import { gerarPedidosExemplo } from '../mocks/pedidosExemplo';
import type { UsuarioMock } from '../mocks/usuarios';

const ID_CLIENTE_EXEMPLO = 'u-exemplo';

/**
 * Cria pedidos inventados para o painel não ficar vazio na demonstração.
 * Só funciona em uma loja sem nenhum pedido. Devolve quantos foram criados.
 */
export async function gerarDadosDeExemplo(lojistaId: string): Promise<number> {
  await simularRede(null);

  const lojista = banco.usuarios.find((u) => u.id === lojistaId && u.papel === 'lojista');
  if (!lojista) throw new Error('Só o lojista pode gerar dados de exemplo.');
  if (banco.pedidos.length > 0) {
    throw new Error('Dados de exemplo só podem ser gerados em uma loja sem pedidos.');
  }

  if (!banco.usuarios.some((u) => u.id === ID_CLIENTE_EXEMPLO)) {
    const cliente: UsuarioMock = {
      id: ID_CLIENTE_EXEMPLO,
      nome: 'Cliente Exemplo',
      email: 'exemplo@saigo.dev',
      senha: crypto.randomUUID(), // ninguém sabe: esta conta não serve para entrar
      papel: 'cliente',
      criadoEm: new Date().toISOString(),
    };
    banco.usuarios.push(cliente);
    salvarUsuarios();
  }

  const pedidos = gerarPedidosExemplo(banco.produtos, ID_CLIENTE_EXEMPLO, new Date());
  banco.pedidos.push(...pedidos);
  salvarPedidos();
  return pedidos.length;
}
