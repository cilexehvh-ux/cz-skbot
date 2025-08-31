import {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder
} from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('roles')
  .setDescription('Pošle výběrové menu pro Ping role (multi-select).');

export async function execute(interaction) {
  const select = new StringSelectMenuBuilder()
    .setCustomId('role_menu')
    .setPlaceholder('Vyber/odznač své Ping role')
    .setMinValues(0)
    .setMaxValues(4)
    .addOptions(
      { label: '📅 Event Ping', value: '1407711260438429727', description: 'Upozornění na eventy a akce' },
      { label: '📢 Oznámení Ping', value: '1407711359315083335', description: 'Důležitá oznámení a novinky' },
      { label: '📝 Nábory Ping', value: '1407711491771072512', description: 'Informace o náborech' },
      { label: '❓ Ask Ping', value: '1410616372462882846', description: 'Pingy při otázkách a Q&A' }
    );

  const row = new ActionRowBuilder().addComponents(select);

  await interaction.reply({
    content: `
🎉 **Ping role – vyber si, co chceš dostávat!**

👉 V menu níže si zatrhni, které pingy tě zajímají. Můžeš mít vybraných víc rolí najednou a kdykoliv je zase odebrat.

**Dostupné role:**
- 📅 <@&1407711260438429727> — Role pro upozornění na připravované eventy a akce.
- 📢 <@&1407711359315083335> — Důležitá oznámení a novinky ze serveru.
- 📝 <@&1407711491771072512> — Informace o náborech nových členů či týmů.
- ❓ <@&1410616372462882846> — Role pro ankety, otázky a návrhy.

⬇️ Teď si vyber svoje role níže:
    `,
    components: [row],
    // zobrazí role jako @RoleName, ale NEPINGNE je
    allowedMentions: { parse: [] }
  });
}
