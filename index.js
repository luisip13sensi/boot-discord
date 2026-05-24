const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionsBitField,
    ChannelType,
    Events,
    REST,
    Routes,
    SlashCommandBuilder
  } = require("discord.js");

  const TOKEN = process.env.TOKEN;
  const CHAVE_PIX = "luis.ip13sensi@gmail.com";

  if (!TOKEN) {
    console.error("ERRO: variavel TOKEN nao encontrada. Defina ela nas variaveis de ambiente.");
    process.exit(1);
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages
    ]
  });

  const commands = [
    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Envia a mensagem de abertura de tickets neste canal")
      .toJSON()
  ];

  client.once(Events.ClientReady, async (c) => {
    console.log("Bot ligado: " + c.user.tag);
    try {
      const rest = new REST({ version: "10" }).setToken(TOKEN);
      await rest.put(Routes.applicationCommands(c.user.id), { body: commands });
      console.log("Comandos slash registrados com sucesso.");
    } catch (err) {
      console.error("Erro ao registrar comandos slash:", err.message);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {

      if (interaction.isChatInputCommand() && interaction.commandName === "setup") {
        const embed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle("Suporte / Compras")
          .setDescription("Clique no botao abaixo para abrir um ticket e ver as informacoes do pack de sensibilidade.");

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("abrir_ticket")
            .setLabel("Abrir Ticket")
            .setStyle(ButtonStyle.Primary)
        );

        await interaction.channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: "Mensagem de tickets enviada!", ephemeral: true });
        return;
      }

      if (interaction.isButton() && interaction.customId === "abrir_ticket") {
        const nomeCanal = "ticket-" + interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, "");

        const existente = interaction.guild.channels.cache.find((c) => c.name === nomeCanal);
        if (existente) {
          await interaction.reply({ content: "Voce ja tem um ticket aberto: " + existente.toString(), ephemeral: true });
          return;
        }

        const canal = await interaction.guild.channels.create({
          name: nomeCanal,
          type: ChannelType.GuildText,
          permissionOverwrites: [
            { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            {
              id: interaction.user.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ReadMessageHistory
              ]
            }
          ]
        });

        const embed = new EmbedBuilder()
          .setColor(0x57F287)
          .setTitle("Pack de Sensibilidade")
          .setDescription(
            "Ola " + interaction.user.toString() + "\n\n" +
            "eu tenho meu proprio pack de sensibilidade\n" +
            "que serve para todos os iPhones\n\n" +
            "Informacoes:\n\n" +
            "Sensibilidade atualizada\n" +
            "Configuracoes ios\n" +
            "Metodo Full Vermelho\n" +
            "Metodo 2X\n" +
            "Otimizacao = +fps no FF\n\n" +
            "Tudo isso por apenas R$14,99\n\n" +
            "Clique em **Gerar chave** para ver a chave Pix e finalizar sua compra."
          );

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId("gerar_chave").setLabel("Gerar chave").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId("fechar").setLabel("Nao tenho interesse").setStyle(ButtonStyle.Danger)
        );

        await canal.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: "Ticket criado: " + canal.toString(), ephemeral: true });
        return;
      }

      if (interaction.isButton() && interaction.customId === "gerar_chave") {
        await interaction.reply({
          content: "Chave Pix para pagamento:\n\n`" + CHAVE_PIX + "`\n\nCopie a chave acima e realize o pagamento. Obrigado!",
          ephemeral: true
        });
        return;
      }

      if (interaction.isButton() && interaction.customId === "fechar") {
        const canal = interaction.channel;
        await interaction.reply({ content: "Ticket sera fechado em 3 segundos...", ephemeral: true });
        setTimeout(async () => {
          try { await canal.delete("Ticket fechado pelo usuario"); }
          catch (err) { console.error("Erro ao deletar canal:", err.message); }
        }, 3000);
        return;
      }

    } catch (err) {
      console.error("Erro na interacao:", err.message);
      try {
        const msg = { content: "Ocorreu um erro. Tente novamente.", ephemeral: true };
        if (interaction.replied || interaction.deferred) await interaction.followUp(msg);
        else await interaction.reply(msg);
      } catch (_) {}
    }
  });

  process.on("uncaughtException", (err) => { console.error("Erro nao tratado:", err.message); });
  process.on("unhandledRejection", (reason) => { console.error("Promise rejeitada:", reason); });

  client.login(TOKEN).catch((err) => {
    console.error("Falha ao fazer login no Discord:", err.message);
    process.exit(1);
  });
  