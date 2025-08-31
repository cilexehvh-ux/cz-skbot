import 'dotenv/config';
import {
  Client,
  GatewayIntentBits,
  Partials,
  Events,
  ActionRowBuilder,
  StringSelectMenuBuilder
} from 'discord.js';
import { execute as rolesExecute } from './commandsroles.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.GuildMember]
});

// mapování roleId -> hezký název (používáme i v hláškách)
const ROLE_IDS = {
  '1407711260438429727': 'Event Ping',
  '1407711359315083335': 'Oznámení Ping',
  '1407711491771072512': 'Nábory Ping',
  '1410616372462882846': 'Ask Ping'
};

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Přihlášen jako ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  // Slash command /roles
  if (interaction.isChatInputCommand() && interaction.commandName === 'roles') {
    return rolesExecute(interaction);
  }

  // Zpracování multi-select dropdownu
  if (interaction.isStringSelectMenu() && interaction.customId === 'role_menu') {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const botMember = interaction.guild.members.me;

    const selected = new Set(interaction.values);
    const added = [];
    const removed = [];
    const skipped = []; // role, které bot nemůže měnit (hierarchie/opr.)

    for (const roleId of Object.keys(ROLE_IDS)) {
      const role = interaction.guild.roles.cache.get(roleId);
      // bezpečnostní kontrola, zda bot na tu roli dosáhne
      const manageable =
        role &&
        botMember.roles.highest.comparePositionTo(role) > 0 &&
        role.editable; // extra guard

      const hasRole = member.roles.cache.has(roleId);
      const shouldHave = selected.has(roleId);

      try {
        if (!manageable) {
          if (hasRole !== shouldHave) skipped.push(ROLE_IDS[roleId]);
          continue;
        }

        if (!hasRole && shouldHave) {
          await member.roles.add(roleId, 'Reaction roles menu add');
          added.push(ROLE_IDS[roleId]);
        } else if (hasRole && !shouldHave) {
          await member.roles.remove(roleId, 'Reaction roles menu remove');
          removed.push(ROLE_IDS[roleId]);
        }
      } catch (err) {
        console.error(`Chyba při změně role ${ROLE_IDS[roleId]}:`, err);
        skipped.push(ROLE_IDS[roleId]);
      }
    }

    // poskládáme hezké shrnutí
    const parts = [];
    if (added.length) parts.push(`✅ **Přidáno:** ${added.map(r => `\`${r}\``).join(', ')}`);
    if (removed.length) parts.push(`🗑️ **Odebráno:** ${removed.map(r => `\`${r}\``).join(', ')}`);
    if (skipped.length) {
      parts.push(
        `⚠️ **Nepovedlo se upravit:** ${skipped.map(r => `\`${r}\``).join(', ')} ` +
        `— zkontroluj, že role bota je **nad** těmito rolemi a má oprávnění **Manage Roles**.`
      );
    }
    if (!parts.length) parts.push('ℹ️ Žádná změna rolí.');

    await interaction.reply({
      content:
        `🔔 **Tvoje ping role byly aktualizovány**\n` +
        parts.join('\n'),
      ephemeral: true
    });
  }
});

client.login(process.env.DISCORD_TOKEN);
