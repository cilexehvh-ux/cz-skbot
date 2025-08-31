import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { data as rolesCmd } from './commandsroles.js';   // 👈 už není složka

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: [rolesCmd.toJSON()] }
    );
    console.log('✔ Slash příkazy nasazeny.');
  } catch (err) {
    console.error('Nasazení selhalo:', err);
  }
})();
