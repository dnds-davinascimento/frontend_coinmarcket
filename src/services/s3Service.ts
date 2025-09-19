import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from 'uuid';

// Configuração do cliente S3
const s3Client = new S3Client({
  region: process.env.NEXT_PUBLIC_AWS_REGION || "sa-east-1",
  credentials: {
    accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY || "",
  },
});

/**
 * Faz upload de um arquivo para o S3
 * @param {File} file - Arquivo a ser enviado
 * @param {string} folder - Pasta de destino (opcional)
 * @returns {Promise<{url: string, key: string}>} URL pública e chave do arquivo
 */
export const uploadFile = async (file: File, folder: string = 'uploads'): Promise<{url: string, key: string}> => {
  try {
    // Validação básica do arquivo
    if (!(file instanceof Blob)) {
      throw new Error("O arquivo fornecido não é válido");
    }

    // Gera um nome único para o arquivo
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const fileKey = `${folder}/${fileName}`;

    // Converte o arquivo para Buffer
    const fileBuffer = await file.arrayBuffer();

    // Configura os parâmetros do upload
    const uploadParams = {
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME!,
      Key: fileKey,
      Body: Buffer.from(fileBuffer),
      ContentType: file.type,
    };

    // Executa o upload
    const command = new PutObjectCommand(uploadParams);
    await s3Client.send(command);

    // Retorna a URL pública e a chave do arquivo
    const publicUrl = `https://${uploadParams.Bucket}.s3.amazonaws.com/${uploadParams.Key}`;
    return { url: publicUrl, key: fileKey };
    
  } catch (error) {
   
    throw error;
  }
};

/**
 * Deleta um arquivo do S3
 * @param {string} fileKey - Chave do arquivo no S3
 * @returns {Promise<boolean>} True se o arquivo foi deletado com sucesso
 */
export const deleteFile = async (fileKey: string): Promise<boolean> => {
  try {
    
    const deleteParams = {
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME!,
      Key: fileKey,
    };

    const command = new DeleteObjectCommand(deleteParams);
    await s3Client.send(command);
    return true;
  } catch (error) {
  
    throw error;
  }
};

/**
 * Gera uma URL assinada para um arquivo privado
 * @param {string} fileKey - Chave do arquivo no S3
 * @param {number} expiresIn - Tempo de expiração em segundos (padrão: 3600 - 1 hora)
 * @returns {Promise<string>} URL assinada temporária
 */
export const getSignedFileUrl = async (fileKey: string, expiresIn: number = 3600): Promise<string> => {
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME!,
      Key: fileKey,
    });

    return await getSignedUrl(s3Client, command, { expiresIn });
  } catch (error) {
   
    throw error;
  }
};

/**
 * Valida um arquivo antes do upload
 * @param {File} file - Arquivo a ser validado
 * @param {object} options - Opções de validação
 * @param {string[]} options.allowedTypes - Tipos MIME permitidos
 * @param {number} options.maxSize - Tamanho máximo em bytes
 */
export const validateFile = (file: File, options: { allowedTypes?: string[], maxSize?: number } = {}) => {
  const { allowedTypes = ['image/jpeg', 'image/png', 'image/webp'], maxSize = 5 * 1024 * 1024 } = options;

  if (!allowedTypes.includes(file.type)) {
    throw new Error(`Tipo de arquivo não suportado. Tipos permitidos: ${allowedTypes.join(', ')}`);
  }

  if (file.size > maxSize) {
    throw new Error(`Arquivo muito grande. Tamanho máximo permitido: ${maxSize / (1024 * 1024)}MB`);
  }
};
/* Função que envia para o S3 via signed URL: */
interface SignedUrlResponse {
  url: string;
  key: string;
}

export const uploadFileToS3 = async (
  file: File,
  folder: string
): Promise<{ url: string; key: string }> => {
  const filetype: string = file.type;

  // 1. Pede a signed URL
  const res: Response = await fetch(
    `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/s3-signed-url`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder, filetype }),
    }
  );

  const { url, key }: SignedUrlResponse = await res.json();

  // 2. Faz o upload direto pro S3
  await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": filetype,
    },
    body: file,
  });

  // 3. Retorna a URL final
  return {
    url: `https://${process.env.NEXT_PUBLIC_AWS_BUCKET_NAME}.s3.${process.env.NEXT_PUBLIC_AWS_REGION}.amazonaws.com/${key}`,
    key,
  };
};
