
// ===================================
//  TELEGRAM SLOT BOOKING BOT (HYBRID)
// ===================================
const TelegramBot = require('node-telegram-bot-api');

// 🔹 Replace this with your BotFather token
const token = '8202167439:AAFgnrAqgfxYmcOhIjISJwMsr66yYEImRE4';

// 🔹 Create bot instance
const bot = new TelegramBot(token, { polling: true });

// Optional: Restrict to one group or chat
const ALLOWED_CHAT_ID = 5152897345;

// Temporary storage (replace with DB later)
let schedulerRunning = false;
let highPrioritySlots = ["4 AM", "3 AM", "2:30 AM"];
let normalSlots = ["5 AM", "1 PM"];

// ===================================
// 🔹 Helper: Main Menu Keyboard
// ===================================
function getMainMenu() {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '▶️ Start Scheduler', callback_data: 'start' },
          { text: '🛑 Stop Scheduler', callback_data: 'stop' },
        ],
        [
          { text: '📊 Status', callback_data: 'status' },
          { text: '⚙️ Settings', callback_data: 'settings' },
        ],
        [
          { text: '📅 View Slots', callback_data: 'slots' },
        ]
      ]
    }
  };
}

// ===================================
// 🔹 Start Command
// ===================================
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.chat.first_name || "User";
  bot.sendMessage(
    chatId,
    `👋 Hello ${name}! I’m your Slot Booking Bot.\n\nChoose an option below or type a command.`,
    getMainMenu()
  );
});

// ===================================
// 🔹 Handle Button Clicks
// ===================================
bot.on('callback_query', (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (chatId !== ALLOWED_CHAT_ID) return;

  handleCommand(chatId, data);
  bot.answerCallbackQuery(query.id);
});

// ===================================
// 🔹 Handle Typed Commands
// ===================================
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim().toLowerCase();

  if (!text || text.startsWith("/")) return; // skip commands already handled

  if (ALLOWED_CHAT_ID && chatId !== ALLOWED_CHAT_ID) return;

  // Parse message text
  if (text.startsWith("set high")) {
    const slots = text.replace("set high", "").trim();
    highPrioritySlots = slots.split(" ").map((s) => s.toUpperCase());
    bot.sendMessage(chatId, `✅ Updated high priority slots to: ${highPrioritySlots.join(", ")}`);
  } else if (text.startsWith("set normal")) {
    const slots = text.replace("set normal", "").trim();
    normalSlots = slots.split(" ").map((s) => s.toUpperCase());
    bot.sendMessage(chatId, `✅ Updated normal slots to: ${normalSlots.join(", ")}`);
  } else {
    handleCommand(chatId, text);
  }
});

// ===================================
// 🔹 Command Handler (Shared for text/buttons)
// ===================================
function handleCommand(chatId, cmd) {
  switch (cmd) {
    case 'start':
      schedulerRunning = true;
      bot.sendMessage(chatId, '✅ Scheduler started successfully!');
      break;

    case 'stop':
      schedulerRunning = false;
      bot.sendMessage(chatId, '🛑 Scheduler stopped.');
      break;

    case 'status':
      const status = schedulerRunning ? '🟢 Running' : '🔴 Stopped';
      bot.sendMessage(chatId, `📊 Scheduler Status: ${status}`);
      break;

    case 'settings':
      bot.sendMessage(
        chatId,
        `⚙️ Current Settings:\n\nHigh Priority Slots: ${highPrioritySlots.join(", ")}\nNormal Slots: ${normalSlots.join(", ")}\n\nYou can update them:\n👉 "set high 4am 3am 2:30am"\n👉 "set normal 5am 1pm"`
      );
      break;

    case 'slots':
      bot.sendMessage(
        chatId,
        `📅 Available Slots:\nHigh: ${highPrioritySlots.join(", ")}\nNormal: ${normalSlots.join(", ")}`
      );
      break;

    default:
      bot.sendMessage(chatId, '🤔 Unknown command. Try `/start` or click a button.');
  }
}

console.log("✅ Telegram Slot Booking Bot running...");

