import React from "react";

const Discount = () => {
  // Lista de vendedores de exemplo
  const vendedores = [
    { id: 1, nome: "Carlos Silva" },
    { id: 2, nome: "Ana Paula Oliveira" },
    { id: 3, nome: "Marcos Antônio" },
    { id: 4, nome: "Juliana Costa" },
    { id: 5, nome: "Ricardo Almeida" },
    { id: 6, nome: "Fernanda Souza" }
  ];

  return (
    <div className="lg:max-w-[670px] w-full">
      <form>
        {/* Coupon box */}
        <div className="bg-white shadow-1 rounded-[10px]">
          <div className="border-b border-gray-3 py-5 px-4 sm:px-5.5">
            <h3 className="text-lg font-medium text-gray-800">
              Selecione o vendedor que fez sua indicação
            </h3>
          </div>

          <div className="py-8 px-4 sm:px-8.5">
            <div className="flex flex-wrap gap-4 xl:gap-5.5">
              <div className="max-w-[426px] w-full">
                <select
                  name="vendedor"
                  id="vendedor"
                  className="rounded-md border border-gray-3 bg-gray-1 text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                >
                  <option value="">Selecione um vendedor</option>
                  {vendedores.map((vendedor) => (
                    <option key={vendedor.id} value={vendedor.id}>
                      {vendedor.nome}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex font-medium text-white bg-blue py-3 px-8 rounded-md ease-out duration-200 hover:bg-blue-dark"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Discount;