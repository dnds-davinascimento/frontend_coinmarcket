export const formatarValor = (valor: number | string | null | undefined): string => {
  // Trata casos de valores nulos/vazios
  if (valor === null || valor === undefined || valor === '') {
    return '0,00';
  }

  // Converte para string para manipulação
  const valorString = String(valor);

  // Verifica se é um número com ponto decimal e sem separadores de milhar (como "50.08")
  if (/^\d+\.\d+$/.test(valorString)) {
    const numero = Number(valorString);
    return numero.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Caso contrário, processa como antes (para outros formatos)
  const valorNumerico = valorString
    .replace(/\./g, '')  // Remove todos os pontos (separadores de milhar)
    .replace(',', '.');  // Substitui vírgula decimal por ponto

  // Converte para número
  const numero = Number(valorNumerico);

  // Verifica se é um número válido
  if (isNaN(numero)) {
    return '0,00';
  }

  // Formata para o padrão brasileiro
  return numero.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};