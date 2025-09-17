const { Client, GatewayIntentBits } = require('discord.js');
const Efi = require('sdk-node-apis-efi');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

client.once('ready', () => {
    console.log(`Bot online como ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content.startsWith('!comprar')) {
        // Exemplo: !comprar 10.00
        const args = message.content.split(' ');
        if (args.length < 2) {
            return message.reply('Use: !comprar <valor>');
        }
    let valor = args[1];
    // Garante o formato correto: duas casas decimais, ponto como separador
    valor = parseFloat(valor.replace(',', '.')).toFixed(2);
        try {
            // Chamada à API EFI para gerar cobrança PIX
            const pixResponse = await gerarCobrancaPix(valor);
            if (pixResponse) {
                // Envia o valor em uma mensagem
                await message.reply(`Pagamento PIX gerado!\nValor: R$${valor}`);
                // Envia o Copia e Cola como texto/bloco de código, como estava antes
                if (pixResponse.copiaECola.length <= 4000) {
                    await message.reply('Copia e Cola do PIX:\n```' + pixResponse.copiaECola + '```');
                } else {
                    const { MessageAttachment } = require('discord.js');
                    const copiaEColaBuffer = Buffer.from(pixResponse.copiaECola, 'utf-8');
                    const attachment = new MessageAttachment(copiaEColaBuffer, 'copia-e-cola.txt');
                    await message.reply({ content: 'Copia e Cola do PIX em anexo:', files: [attachment] });
                }
                // Envia o QR Code apenas como imagem .png
                if (pixResponse.qrCodeUrl) {
                    const { AttachmentBuilder } = require('discord.js');
                    if (pixResponse.qrCodeUrl.startsWith('http')) {
                        try {
                            const axios = require('axios');
                            const response = await axios.get(pixResponse.qrCodeUrl, { responseType: 'arraybuffer' });
                            const buffer = Buffer.from(response.data, 'binary');
                            const attachment = new AttachmentBuilder(buffer, { name: 'qrcode.png' });
                            await message.reply({ files: [attachment] });
                        } catch (err) {
                            // Se falhar, não envia nada
                        }
                    } else if (pixResponse.qrCodeUrl.startsWith('data:image')) {
                        const base64Data = pixResponse.qrCodeUrl.split(',')[1];
                        const buffer = Buffer.from(base64Data, 'base64');
                        const attachment = new AttachmentBuilder(buffer, { name: 'qrcode.png' });
                        await message.reply({ files: [attachment] });
                    }
                }
            } else {
                await message.reply('Erro ao gerar cobrança PIX. Verifique as credenciais, chave PIX e configuração da API.');
            }
        } catch (err) {
            console.error('Erro detalhado:', err);
            await message.reply(`Erro ao processar pagamento: ${err.message}`);
        }
    }
});

async function gerarCobrancaPix(valor) {
    const clientId = process.env.EFI_CLIENT_ID;
    const clientSecret = process.env.EFI_CLIENT_SECRET;
    const pixKey = process.env.EFI_PIX_KEY;
    const certPath = process.env.EFI_CERT_PATH;
    const sandbox = false;

    const efi = new Efi({
        client_id: clientId,
        client_secret: clientSecret,
        certificate: certPath,
        sandbox: sandbox
    });

    try {
        const body = {
            calendario: { expiracao: 3600 },
            valor: { original: valor },
            chave: pixKey,
            solicitacaoPagador: 'Pagamento de compra no Discord',
        };
        const response = await efi.pixCreateImmediateCharge({}, body);
        console.log('Resposta EFI:', response);
        const data = response.data || response;
    const locId = String(data.loc.id);
    const qrResponse = await efi.pixGenerateQRCode({ id: locId });
        return {
            copiaECola: data.pixCopiaECola || data.copiaECola,
            qrCodeUrl: qrResponse.imagemQrcode || qrResponse.qrcode,
        };
    } catch (error) {
        console.error('Erro na API EFI (completo):', error);
        if (error.response && error.response.data) {
            throw new Error(JSON.stringify(error.response.data));
        } else if (error.message) {
            throw new Error(error.message);
        } else {
            throw new Error(JSON.stringify(error));
        }
    }
}

client.login(process.env.DISCORD_TOKEN);
