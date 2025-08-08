import { Client, GatewayIntentBits, Events } from 'discord.js';
import * as cron from 'node-cron';
import { storage } from './storage';

// Create Discord client with message content intent
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent
    ]
});

// Configuration
const CONFIG = {
    PRAYER_SUBMISSION_CHANNEL_ID: process.env.PRAYER_SUBMISSION_CHANNEL_ID || '1399644885258080298',
    NOTIFICATION_CHANNEL_ID: process.env.NOTIFICATION_CHANNEL_ID || '1398166643976175627',
    GREETING_CHANNEL_ID: process.env.GREETING_CHANNEL_ID || '1398166643976175627',
};

// Bot ready event
client.once(Events.ClientReady, (readyClient) => {
    console.log(`✅ Prayer Bot is ready! Logged in as ${readyClient.user.tag}`);
    
    // Initialize bot activity
    storage.createBotActivity({
        action: `Bot logged in as ${readyClient.user.tag}`,
        userId: null,
        channelId: null,
    });
    
    // Set up prayer time reminders
    setupPrayerReminders();
});

// Message handler
client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;

    const channelId = message.channel.id;
    const userId = message.author.id;
    const userName = message.author.username;
    const originalContent = message.content;
    const content = message.content.trim().toLowerCase();

    // Debug logging
    console.log(`📝 Message from ${userName} in channel ${channelId}: original="${originalContent}" | trimmed="${content}" | length=${content.length}`);

    const greetings = ['hi', 'hello', 'help', 'commands', 'menu', 'start', 'bot'];

    // Respond to greetings with command menu
    if (channelId === CONFIG.GREETING_CHANNEL_ID && greetings.includes(content)) {
        const embed = {
            color: 0x3498db,
            title: '🙏 Prayer Bot Commands',
            description: 'React to this message with the emoji to use a command:',
            fields: [
                { name: '📖 View Prayers', value: 'React with 📖', inline: true },
                { name: '🔢 Prayer Count', value: 'React with 🔢', inline: true },
                { name: '❓ Help', value: 'React with ❓', inline: true },
                { name: '🗑️ Clear All Prayers', value: 'Type "prayersalldone" (Admins only)', inline: false }
            ],
            timestamp: new Date().toISOString()
        };

        const sentMessage = await message.reply({ embeds: [embed] });
        await sentMessage.react('📖');
        await sentMessage.react('🔢');
        await sentMessage.react('❓');
        
        await storage.createBotActivity({
            action: `Command menu displayed for ${userName}`,
            userId: userId,
            channelId: channelId,
        });
        
        return;
    }

    // Handle prayer submissions
    try {
        if (channelId === CONFIG.PRAYER_SUBMISSION_CHANNEL_ID) {
            // Check if message has meaningful content (at least 8 characters)
            if (originalContent.trim().length < 8) {
                await message.react('❌');
                await message.reply('⚠️ Prayer requests must be at least 8 characters long. Please provide a meaningful prayer request.');
                console.log(`❌ Prayer rejected from ${userName}: too short (${originalContent.length} characters)`);
                return;
            }
            
            const prayerContent = originalContent.trim();
            
            // Store prayer in database
            await storage.createPrayer({
                userId: userId,
                userName: userName,
                content: prayerContent,
                channelId: channelId,
            });
            
            // React to the message to acknowledge receipt
            await message.react('🙏');
            
            console.log(`✅ Prayer submitted by ${userName}: ${prayerContent}`);
        }

        // Handle management commands
        if (channelId === CONFIG.NOTIFICATION_CHANNEL_ID) {
            console.log(`🔍 Checking command in notification channel: "${content}" (length: ${content.length})`);
            
            if (content === 'prayersalldone') {
                console.log(`✅ Clear command by ${userName}`);
                await handleClearPrayers(message);
            } else if (content === 'test') {
                console.log(`🧪 Test command by ${userName}`);
                await message.reply('✅ Bot is working! Type "prayersalldone" to clear prayers.');
            } else if (content.includes('prayers') && content.includes('done')) {
                console.log(`❌ Close match attempt: "${content}"`);
                await message.reply('💡 To clear all prayers, type exactly: **prayersalldone** (all lowercase, no spaces)');
            } else if (content.includes('prayers') || content.includes('clear')) {
                console.log(`❌ Partial match: "${content}"`);
                await message.reply('💡 To clear all prayers, type exactly: **prayersalldone** (all lowercase, no spaces)');
            } else if (content.length === 0) {
                console.log(`📝 Empty message from ${userName}`);
                await message.reply('📋 Available commands:\n• Type **prayersalldone** to clear all prayers\n• Type **test** to check bot status\n• React with 📖 to view prayers');
            } else if (content === 'testnotification') {
                console.log(`🧪 Test notification by ${userName}`);
                await sendTestNotifications(message.channel);
            }
            // Don't respond to unknown commands - let people chat normally
        }
    } catch (error) {
        console.error('❌ Error handling message:', error);
        await message.reply('⚠️ Something went wrong. Please try again.');
    }
});

// Reaction handler
client.on(Events.MessageReactionAdd, async (reaction, user) => {
    if (user.bot) return;
    if (!reaction.message.author?.bot) return;
    if (reaction.message.channel.id !== CONFIG.NOTIFICATION_CHANNEL_ID) return;

    try {
        const emoji = reaction.emoji.name;
        console.log(`➡️ ${user.username} reacted with ${emoji}`);

        switch (emoji) {
            case '📖':
                await handleViewPrayers(reaction.message);
                break;
            case '🔢':
                await handlePrayerCount(reaction.message);
                break;
            case '❓':
                await handleHelp(reaction.message);
                break;
            case '🙏': {
                const embed = {
                    color: 0x3498db,
                    title: '🙏 Prayer Bot Commands',
                    description: 'React to this message with the emoji to use a command:',
                    fields: [
                        { name: '📖 View Prayers', value: 'React with 📖', inline: true },
                        { name: '🔢 Prayer Count', value: 'React with 🔢', inline: true },
                        { name: '❓ Help', value: 'React with ❓', inline: true },
                        { name: '🗑️ Clear All Prayers', value: 'Type "prayersalldone" (Admins only)', inline: false }
                    ],
                    timestamp: new Date().toISOString()
                };
                if (reaction.message.channel && 'send' in reaction.message.channel) {
                    const menuMessage = await reaction.message.channel.send({ embeds: [embed] });
                    await menuMessage.react('📖');
                    await menuMessage.react('🔢');
                    await menuMessage.react('❓');
                }
                break;
            }
        }
        
        await storage.createBotActivity({
            action: `User ${user.username} reacted with ${emoji}`,
            userId: user.id,
            channelId: reaction.message.channel.id,
        });
        
    } catch (error) {
        console.error('❌ Error handling reaction:', error);
    }
});

// Command handlers
async function handleViewPrayers(message: any) {
    try {
        const prayers = await storage.getActivePrayers();
        
        if (prayers.length === 0) {
            const embed = {
                color: 0x9b59b6,
                title: '📖 Prayer Requests',
                description: '✨ No prayer requests at this time.\n\n🙏 *"Again, truly I tell you that if two of you on earth agree about anything they ask for, it will be done for them by my Father in heaven."* - Matthew 18:19',
                footer: { text: 'Submit your prayer requests in the prayer channel' },
                timestamp: new Date().toISOString()
            };
            await message.channel.send({ embeds: [embed] });
            return;
        }

        // Create beautifully formatted prayer request display
        const embeds = [];
        const userCount = new Set(prayers.map(p => p.userName)).size;
        
        // Main header embed
        const headerEmbed = {
            color: 0x9b59b6,
            title: '🙏 Community Prayer Requests',
            description: `**${prayers.length} prayer requests** from **${userCount} members**\n\n*"The prayer of a righteous person is powerful and effective."* - James 5:16`,
            fields: [
                {
                    name: '🕐 Latest Update',
                    value: new Date(prayers[prayers.length - 1].createdAt).toLocaleString(),
                    inline: true
                },
                {
                    name: '👥 Praying Together',
                    value: `${userCount} members`,
                    inline: true
                }
            ],
            timestamp: new Date().toISOString()
        };
        embeds.push(headerEmbed);

        // Create detailed prayer embeds (limit to prevent spam)
        const maxDisplayPrayers = 12;
        const displayPrayers = prayers.slice(-maxDisplayPrayers); // Show most recent
        
        for (const prayer of displayPrayers) {
            const prayerDate = new Date(prayer.createdAt);
            const timeAgo = getTimeAgo(prayerDate);
            
            const prayerEmbed = {
                color: 0x3498db,
                fields: [
                    {
                        name: `🙏 ${prayer.userName}`,
                        value: `*${timeAgo}*`,
                        inline: false
                    },
                    {
                        name: '📝 Prayer Request',
                        value: `"${prayer.content}"`,
                        inline: false
                    }
                ],
                footer: { text: '🤲 Let us pray together for this request' }
            };
            embeds.push(prayerEmbed);
        }
        
        // If there are more prayers than displayed, add a summary
        if (prayers.length > maxDisplayPrayers) {
            const summaryEmbed = {
                color: 0xe67e22,
                title: '📊 Additional Requests',
                description: `And ${prayers.length - maxDisplayPrayers} more prayer requests...\n\n🙏 *All requests are held in prayer*`,
                footer: { text: 'God hears every prayer' }
            };
            embeds.push(summaryEmbed);
        }

        // Send all embeds
        for (const embed of embeds) {
            await message.channel.send({ embeds: [embed] });
            // Small delay to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        
    } catch (error) {
        console.error('Error viewing prayers:', error);
        await message.channel.send('❌ Error retrieving prayers.');
    }
}

// Helper function to get human-readable time ago
function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
}

async function handlePrayerCount(message: any) {
    try {
        const stats = await storage.getBotStats();
        
        const embed = {
            color: 0x3498db,
            title: '🔢 Prayer Statistics',
            fields: [
                { name: 'Total Prayers', value: stats.totalPrayers.toString(), inline: true },
                { name: 'Active Users', value: stats.activeUsers.toString(), inline: true },
                { name: 'Commands Used', value: stats.commandsUsed.toString(), inline: true }
            ],
            timestamp: new Date()
        };
        
        await message.channel.send({ embeds: [embed] });
    } catch (error) {
        console.error('Error getting prayer count:', error);
        await message.channel.send('❌ Error retrieving prayer statistics.');
    }
}

async function handleHelp(message: any) {
    const embed = {
        color: 0x3498db,
        title: '❓ Prayer Bot Help',
        description: 'Here are the available commands:',
        fields: [
            { name: '📖 View Prayers', value: 'See all active prayer requests', inline: false },
            { name: '🔢 Prayer Count', value: 'View prayer statistics', inline: false },
            { name: '🙏 Submit Prayer', value: 'Send a message in the prayer channel', inline: false },
            { name: '🗑️ Clear Prayers', value: 'Admin only: Type "prayersalldone"', inline: false }
        ],
        footer: { text: 'React with the emoji to use a command' },
        timestamp: new Date()
    };
    
    await message.channel.send({ embeds: [embed] });
}

async function handleClearPrayers(message: any) {
    try {
        await storage.clearAllPrayers();
        await message.reply('✅ All prayers have been cleared.');
    } catch (error) {
        console.error('Error clearing prayers:', error);
        await message.reply('❌ Error clearing prayers.');
    }
}

// Prayer time reminder system
function setupPrayerReminders() {
    console.log('🕕 Setting up prayer time reminders...');
    
    // Christian prayer times - Morning, Afternoon, Evening
    const prayerTimes = [
        { name: 'Morning Prayer', time: '06:00', reminderTime: '05:50', emoji: '🌅' },
        { name: 'Afternoon Prayer', time: '15:00', reminderTime: '14:50', emoji: '☀️' },
        { name: 'Evening Prayer', time: '19:00', reminderTime: '18:50', emoji: '🌆' }
    ];

    prayerTimes.forEach(prayer => {
        const [reminderHour, reminderMinute] = prayer.reminderTime.split(':');
        const [prayerHour, prayerMinute] = prayer.time.split(':');
        
        // Schedule reminder 10 minutes before prayer time
        cron.schedule(`${reminderMinute} ${reminderHour} * * *`, async () => {
            try {
                const channel = await client.channels.fetch(CONFIG.NOTIFICATION_CHANNEL_ID);
                if (channel && 'send' in channel) {
                    const embed = {
                        color: 0x00ff00,
                        title: `${prayer.emoji} ${prayer.name} Prayer Reminder`,
                        description: `${prayer.name} time is in 10 minutes (${prayer.time})`,
                        fields: [
                            { name: '🙏 Time to Pray', value: 'Come before the Lord in prayer', inline: false },
                            { name: '📝 Submit prayer requests', value: `Use channel <#${CONFIG.PRAYER_SUBMISSION_CHANNEL_ID}>`, inline: false }
                        ],
                        footer: { text: 'Prayer Bot - Automated Reminder' },
                        timestamp: new Date().toISOString()
                    };
                    
                    await channel.send({ embeds: [embed] });
                    
                    await storage.createBotActivity({
                        action: `${prayer.name} prayer reminder sent`,
                        userId: null,
                        channelId: CONFIG.NOTIFICATION_CHANNEL_ID,
                    });
                    
                    console.log(`🕕 ${prayer.name} prayer reminder sent`);
                }
            } catch (error) {
                console.error(`Error sending ${prayer.name} reminder:`, error);
            }
        });
        
        // Schedule actual prayer time notification with prayer requests
        cron.schedule(`${prayerMinute} ${prayerHour} * * *`, async () => {
            try {
                const channel = await client.channels.fetch(CONFIG.NOTIFICATION_CHANNEL_ID);
                if (channel && 'send' in channel) {
                    // Get current prayer requests
                    const prayers = await storage.getActivePrayers();
                    
                    const embed = {
                        color: 0x3498db,
                        title: `${prayer.emoji} ${prayer.name} Prayer Time`,
                        description: `It's time for ${prayer.name}!`,
                        fields: [
                            { name: '🕐 Prayer Time', value: `${prayer.time}`, inline: true },
                            { name: '🙏 Pray Together', value: 'Remember those in need', inline: true }
                        ],
                        footer: { text: 'God bless your prayers' },
                        timestamp: new Date().toISOString()
                    };
                    
                    await channel.send({ embeds: [embed] });
                    
                    // Include prayer requests if any exist
                    if (prayers.length > 0) {
                        const prayerRequestsEmbed = {
                            color: 0x9b59b6,
                            title: '🤲 Current Prayer Requests',
                            description: `Let us pray for these ${prayers.length} requests:`,
                            fields: prayers.slice(-8).map((req, index) => ({
                                name: `${index + 1}. ${req.userName}`,
                                value: `"${req.content.length > 100 ? req.content.substring(0, 100) + '...' : req.content}"`,
                                inline: false
                            })),
                            footer: { text: `${prayers.length} total prayer requests - React with 📖 to see all` },
                            timestamp: new Date().toISOString()
                        };
                        
                        await channel.send({ embeds: [prayerRequestsEmbed] });
                    }
                    
                    console.log(`🕕 ${prayer.name} prayer time notification sent with ${prayers.length} prayer requests`);
                }
            } catch (error) {
                console.error(`Error sending ${prayer.name} notification:`, error);
            }
        });
    });
    
    // Daily prayer schedule reminder (every morning at 6 AM)
    cron.schedule('0 6 * * *', async () => {
        try {
            const channel = await client.channels.fetch(CONFIG.NOTIFICATION_CHANNEL_ID);
            if (channel && 'send' in channel) {
                const embed = {
                    color: 0xffd700,
                    title: '📅 Daily Prayer Schedule',
                    description: 'Today\'s prayer times (UAE Time):',
                    fields: prayerTimes.map(prayer => ({
                        name: `${prayer.emoji} ${prayer.name}`,
                        value: prayer.time,
                        inline: true
                    })),
                    footer: { text: 'Prayer Bot - Daily Schedule' },
                    timestamp: new Date().toISOString()
                };
                
                await channel.send({ embeds: [embed] });
                console.log('📅 Daily prayer schedule sent');
            }
        } catch (error) {
            console.error('Error sending daily schedule:', error);
        }
    });
    
    console.log('✅ Prayer reminders scheduled successfully');
}

// Test notification function to show samples
async function sendTestNotifications(channel: any) {
    try {
        // Sample 10-minute reminder
        const reminderEmbed = {
            color: 0x00ff00,
            title: '🌅 Morning Prayer Reminder',
            description: 'Morning Prayer time is in 10 minutes (6:00 AM)',
            fields: [
                { name: '🙏 Time to Pray', value: 'Come before the Lord in prayer', inline: false },
                { name: '📝 Submit prayer requests', value: `Use channel <#${CONFIG.PRAYER_SUBMISSION_CHANNEL_ID}>`, inline: false }
            ],
            footer: { text: 'Prayer Bot - Automated Reminder' },
            timestamp: new Date().toISOString()
        };
        
        await channel.send({ content: '**📢 Sample 10-minute reminder:**', embeds: [reminderEmbed] });
        
        // Wait a moment
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Sample prayer time notification
        const prayerTimeEmbed = {
            color: 0x3498db,
            title: '🌅 Morning Prayer Prayer Time',
            description: 'It\'s time for Morning Prayer!',
            fields: [
                { name: '🕐 Prayer Time', value: '6:00 AM', inline: true },
                { name: '🙏 Pray Together', value: 'Remember those in need', inline: true }
            ],
            footer: { text: 'God bless your prayers' },
            timestamp: new Date().toISOString()
        };
        
        await channel.send({ content: '**📢 Sample prayer time notification:**', embeds: [prayerTimeEmbed] });
        
        // Wait a moment
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Sample prayer requests that would be included
        const samplePrayerRequests = {
            color: 0x9b59b6,
            title: '🤲 Current Prayer Requests',
            description: 'Let us pray for these requests:',
            fields: [
                { name: '1. John', value: '"Please pray for my job interview tomorrow"', inline: false },
                { name: '2. Sarah', value: '"Healing for my grandmother who is in the hospital"', inline: false },
                { name: '3. Mike', value: '"Guidance in making important life decisions"', inline: false }
            ],
            footer: { text: '3 total prayer requests - React with 📖 to see all' },
            timestamp: new Date().toISOString()
        };
        
        await channel.send({ content: '**📢 Prayer requests included with prayer time:**', embeds: [samplePrayerRequests] });
        
        // Wait a moment
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Sample daily schedule
        const scheduleEmbed = {
            color: 0xffd700,
            title: '📅 Daily Prayer Schedule',
            description: 'Today\'s prayer times:',
            fields: [
                { name: '🌅 Morning Prayer', value: '6:00 AM', inline: true },
                { name: '☀️ Afternoon Prayer', value: '3:00 PM', inline: true },
                { name: '🌆 Evening Prayer', value: '7:00 PM', inline: true }
            ],
            footer: { text: 'Prayer Bot - Daily Schedule' },
            timestamp: new Date().toISOString()
        };
        
        await channel.send({ content: '**📢 Sample daily schedule (sent at 6 AM):**', embeds: [scheduleEmbed] });
        
        console.log('🧪 Test notifications sent successfully');
        
    } catch (error) {
        console.error('Error sending test notifications:', error);
        await channel.send('❌ Error sending test notifications.');
    }
}

// Error handlers
client.on(Events.Error, (error) => console.error('❌ Discord client error:', error));
process.on('unhandledRejection', (error) => console.error('❌ Unhandled rejection:', error));
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught exception:', error);
    process.exit(1);
});

// Initialize Discord bot
export function initializeDiscordBot() {
    const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
    if (!BOT_TOKEN) {
        console.error('❌ DISCORD_BOT_TOKEN is missing in environment variables.');
        return false;
    }
    
    client.login(BOT_TOKEN).catch(error => {
        console.error('❌ Failed to login to Discord:', error);
    });
    
    return true;
}

export { client };