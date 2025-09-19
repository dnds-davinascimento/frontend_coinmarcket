"use client"
import Breadcrumb from "@/components/Common/Breadcrumb";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ResponseError } from "@/types/responseError";
import { useLoading } from "@/app/context/LoaderContext";

const Signup = () => {
  const { setLoading } = useLoading();
  // Estados básicos do formulário
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [reTypePassword, setReTypePassword] = useState("");
  
  // Estados adicionais do Customer
  const [type, setType] = useState("company");

  const [phone, setPhone] = useState("");
  const [cpf_cnpj, setCpf_cnpj] = useState("");
  const [rg , setRg] = useState("");
  const [nome_fantasia, setNome_fantasia] = useState("");
  const [razao_social, setRazao_social] = useState("");
  const [stateRegistration, setStateRegistration] = useState("");
  const [indicatorStateRegistration, setIndicatorStateRegistration] = useState("1");
  
  // Estados de endereço (simplificado)
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [codigoCidade, setcodigoCidade] = useState("");

  const [error, setError] = useState("");
  

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    // Validações básicas
    if (password !== reTypePassword) {
      Swal.fire({
        icon: "error",
        title: "Senhas não coincidem",
        text: "Por favor, verifique as senhas inseridas.",
        confirmButtonText: "OK",
        customClass: {
          confirmButton: 'btn-primary' // Classe CSS personalizada
        }
        
      });
      return;
    }

    if (type === "company" && !cpf_cnpj) {
      setError("CNPJ é obrigatório para empresas");
      return;
    }
    setLoading(true);
    setError("");
    setError("");

    try {
      const customerData = {
        name,
        email,
        rg,
        nome_fantasia:name,
        razao_social,
        indicatorStateRegistration,
        password,
        type,
        phone,
        cpf_cnpj,
        stateRegistration,
        endereco: [{
        bairro: neighborhood,
        cep: zipCode,
        descricaoCidade: city,
        descricaoPais: "Brasil",
        codigoCidade: codigoCidade || "",
        complemento: complement,
        estado: state,
        logradouro: street,
        numero: number
        }],
        // Valores padrão
        creditBalance: 0,
        cashbackBalance: 0,
        monthlyPurchases: [],
        transactionHistory: []
      };

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/registerCustomer`, customerData);
      
      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Cadastro realizado com sucesso",
          text: "Você pode fazer login agora.",
          confirmButtonText: "OK",
          customClass: {
            confirmButton: 'btn-primary' // Classe CSS personalizada
          }
        }).then(() => {
          window.location.href = "/signin"; // Redireciona para a página de login
        });
      }
      
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const responseError = error as ResponseError;
        const errorMessage = responseError.response?.data.msg || "Erro ao cadastrar cliente";
        Swal.fire({
          icon: "error",
          title: "Erro",
          text: errorMessage,
          confirmButtonText: "OK",
          customClass: {
            confirmButton: 'btn-primary' // Classe CSS personalizada
          }
        });
      } else {
        setError("Erro inesperado");
      }
      
    } finally {
      setLoading(false);
    }
  };

  /* fazer chamada para o cep para buscar todos os dados do endereço */
  const handleZipCodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setZipCode(value);

    if (value.length === 8) {
      try {
        const response = await axios.get(`https://viacep.com.br/ws/${value}/json/`);
        const data = response.data;
        

        if (!data.erro) {
          setStreet(data.logradouro);
          setNeighborhood(data.bairro);
          setCity(data.localidade);
          setState(data.uf);
          setComplement(data.complemento || "");
          setcodigoCidade(data.ibge);
        } else {
          setError("CEP inválido");
        }
      } catch (error) {
        
        setError("Erro ao buscar endereço");
      }
    }
  };
  useEffect(() => {
   if (zipCode.length === 8) {
      handleZipCodeChange({ target: { value: zipCode } } as React.ChangeEvent<HTMLInputElement>);
    }
  }, [zipCode]);
 

  return (
    <>
      <Breadcrumb title={"Cadastro"} pages={["Cadastro"]} />
      <section className="overflow-hidden py-10 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="max-w-[800px] w-full mx-auto rounded-xl bg-white shadow-1 p-4 sm:p-7.5 xl:p-11">
            <div className="text-center mb-11">
              <h2 className="font-semibold text-xl sm:text-2xl xl:text-heading-5 text-dark mb-1.5">
                Cadastro de Cliente
              </h2>
              <p>Preencha todos os campos obrigatórios</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Seção de Informações Básicas */}
              <div className="md:col-span-2">
                <h3 className="text-lg font-medium mb-4 border-b pb-2">Informações Básicas</h3>
              </div>

              <div>
                <label htmlFor="name" className="block mb-2">
                  Nome da Empresa <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
{/*                                 <div>
                    <label htmlFor="nomeFantasia" className="block mb-2">
                      Nome Fantasia
                    </label>
                    <input
                      type="text"
                      id="nomeFantasia"
                      value={nome_fantasia}
                      onChange={(e) => setNome_fantasia(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div> */}

                  <div>
                    <label htmlFor="razaoSocial" className="block mb-2">
                      Razão Social
                    </label>
                    <input
                      type="text"
                      id="razaoSocial"
                      value={razao_social}
                      onChange={(e) => setRazao_social(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>

              <div>
                <label htmlFor="email" className="block mb-2">
                  Email <span className="text-red">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="password" className="block mb-2">
                  Senha <span className="text-red">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="reTypePassword" className="block mb-2">
                  Confirmar Senha <span className="text-red">*</span>
                </label>
                <input
                  type="password"
                  id="reTypePassword"
                  value={reTypePassword}
                  onChange={(e) => setReTypePassword(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

{/*               <div>
                <label htmlFor="type" className="block mb-2">
                  Tipo de Cliente <span className="text-red">*</span>
                </label>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value as "individual" | "company")}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                >
                  <option value="individual">Pessoa Física</option>
                  <option value="company">Pessoa Jurídica</option>
                </select>
              </div> */}

              <div>
                <label htmlFor="phone" className="block mb-2">
                  Telefone <span className="text-red">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                    <label htmlFor="cpf" className="block mb-2">
                      {/* CPF/ */}CNPJ <span className="text-red">*</span>
                    </label>
                    <input
                      type="text"
                      id="cpf"
                      value={cpf_cnpj}
                      onChange={(e) => setCpf_cnpj(e.target.value)}
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
 {/*                  <div>
                    <label htmlFor="rg" className="block mb-2">
                      RG
                    </label>
                    <input
                      type="text"
                      id="rg"
                      value={rg}
                      onChange={(e) => setRg(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div> */}
                 <>

          {/*         <div>
                    <label htmlFor="cnpj" className="block mb-2">
                      CNPJ <span className="text-red">*</span>
                    </label>
                    <input
                      type="text"
                      id="cnpj"
                      value={cpf_cnpj}
                      onChange={(e) => setCpf_cnpj(e.target.value)}
                      required
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div> */}
                  <div>
                    <label htmlFor="stateRegistration" className="block mb-2">
                      Inscrição Estadual
                    </label>
                    <input
                      type="text"
                      id="stateRegistration"
                      value={stateRegistration}
                      onChange={(e) => setStateRegistration(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="stateRegistration" className="block mb-2">
                      Indicador de Inscrição Estadual
                    </label>
                    <select
                      id="indicatorStateRegistration"
                      value={indicatorStateRegistration}
                      onChange={(e) => setIndicatorStateRegistration(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    >
                      
                      <option value="1">Contribuinte</option>
                      <option value="2">Não Contribuinte</option>
                      <option value="9">Isento</option> 
                    </select>
                  </div>
                </>

              {/* Seção de Endereço */}
              <div className="md:col-span-2 mt-6">
                <h3 className="text-lg font-medium mb-4 border-b pb-2">Endereço</h3>
              </div>
              <div>
                <label htmlFor="zipCode" className="block mb-2">
                  CEP <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="zipCode"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="state" className="block mb-2">
                  Estado <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
             

              <div>
                <label htmlFor="number" className="block mb-2">
                  Número <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="number"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="complement" className="block mb-2">
                  Complemento
                </label>
                <input
                  type="text"
                  id="complement"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="neighborhood" className="block mb-2">
                  Bairro <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="neighborhood"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="city" className="block mb-2">
                  Cidade <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="street" className="block mb-2">
                  Logradouro <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="street"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>





              <div className="md:col-span-2 mt-6">
              <button
                  type="submit"
                  className="w-full flex justify-center font-medium text-white bg-dark py-3 px-6 rounded-lg ease-out duration-200 hover:bg-blue mt-7.5"
                >
                Cadastrar
                </button>
              </div>

              <div className="md:col-span-2 text-center mt-4">
                <p>
                  Já tem uma conta?{" "}
                  <Link href="/signin" className="text-blue-600 hover:underline">
                    Faça login
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Signup;