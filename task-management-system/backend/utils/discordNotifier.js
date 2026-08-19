const sendDiscordNotification = async (webhookUrl, payload) => {
  if (!webhookUrl) return;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`Discord webhook failed with status ${response.status}`);
    }
  } catch (error) {
    console.error('Failed to send Discord notification:', error);
  }
};

module.exports = {
  sendDiscordNotification
};
