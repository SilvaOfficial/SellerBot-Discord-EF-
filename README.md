# SellerBot Discord EFI

Este projeto é um bot para Discord que permite gerar cobranças PIX utilizando a API EFI (Gerencianet) diretamente pelo chat do servidor. O bot foi desenvolvido em Node.js usando a biblioteca discord.js.

## Funcionalidades
- Comando `!comprar <valor>`: Gera uma cobrança PIX no valor informado.
- Envia o Copia e Cola do PIX como texto ou arquivo `.txt` (se muito longo).
- Envia o QR Code do PIX como imagem `.png`.
- Integração com a API EFI para geração de cobranças instantâneas.

## Como funciona
1. O usuário digita `!comprar <valor>` no chat do Discord.
2. O bot gera uma cobrança PIX via API EFI.
3. O bot responde com o valor, o Copia e Cola do PIX e o QR Code como imagem.

## Requisitos
- Node.js
- Discord bot token
- Conta EFI (Gerencianet) com chave PIX, client_id, client_secret e certificado
- Pacotes npm: `discord.js`, `sdk-node-apis-efi`, `dotenv`, `axios`

## Instalação
1. Clone o repositório:
   ```bash
   git clone https://github.com/SilvaOfficial/SellerBot-Discord-EF-.git
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` com as variáveis:
   ```env
   DISCORD_TOKEN=seu_token_do_discord
   EFI_CLIENT_ID=seu_client_id_efi
   EFI_CLIENT_SECRET=seu_client_secret_efi
   EFI_PIX_KEY=sua_chave_pix_efi
   EFI_CERT_PATH=./certificado.p12
   ```
4. Execute o bot:
   ```bash
   node index.js
   ```

## Estrutura do projeto
- `index.js`: Código principal do bot
- `package.json`: Dependências do projeto

## Observações
- O bot só envia o QR Code como imagem `.png`.
- O Copia e Cola do PIX é enviado como texto ou `.txt` se exceder o limite do Discord.
- Certifique-se de que o certificado EFI está no caminho correto.

## Licença
Este projeto é open-source e pode ser utilizado livremente.

## Autor
- SilvaOfficial

## Dúvidas ou sugestões
Abra uma issue no repositório ou entre em contato pelo Discord.
